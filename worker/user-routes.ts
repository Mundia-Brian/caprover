import { Hono } from "hono";
import type { Env } from './core-utils';
import { CaproverServerEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import type { CaproverServer, CaproverApp, CaproverAppDefinition, CaproverLog } from "@shared/types";
interface CaproverApiErrorResponse {
  status: number;
  description: string;
}
interface CaproverApiAppsSuccessResponse {
  status: number;
  description: string;
  data: {
    appDefinitions: CaproverApp[];
  };
}
interface CaproverApiAppDetailsSuccessResponse {
  status: number;
  description: string;
  data: CaproverAppDefinition;
}
interface CaproverApiActionSuccessResponse {
  status: number;
  description: string;
}
interface CaproverApiLogsSuccessResponse {
  status: number;
  description: string;
  data: CaproverLog;
}
export function userRoutes(app: Hono<{ Bindings: Env; }>) {
  // GET all servers
  app.get('/api/servers', async (c) => {
    const page = await CaproverServerEntity.list(c.env);
    return ok(c, page.items);
  });
  // POST a new server
  app.post('/api/servers', async (c) => {
    const { name, url, token } = (await c.req.json()) as { name?: string; url?: string; token?: string; };
    if (!isStr(name) || !isStr(url) || !isStr(token)) {
      return bad(c, 'name, url, and token are required fields.');
    }
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        throw new Error();
      }
    } catch (e) {
      return bad(c, 'Invalid URL format. Please include http:// or https://');
    }
    const newServer: CaproverServer = {
      id: crypto.randomUUID(),
      name: name.trim(),
      url: url.trim().replace(/\/$/, ''), // Remove trailing slash
      token: token.trim()
    };
    const created = await CaproverServerEntity.create(c.env, newServer);
    return ok(c, created);
  });
  // DELETE a server
  app.delete('/api/servers/:id', async (c) => {
    const id = c.req.param('id');
    if (!isStr(id)) return bad(c, 'Invalid server ID.');
    const deleted = await CaproverServerEntity.delete(c.env, id);
    if (!deleted) return notFound(c, 'Server not found.');
    return ok(c, { id, deleted: true });
  });
  // GET all apps for a server
  app.get('/api/servers/:serverId/apps', async (c) => {
    const serverId = c.req.param('serverId');
    if (!isStr(serverId)) return bad(c, 'Invalid server ID.');
    const serverEntity = new CaproverServerEntity(c.env, serverId);
    if (!(await serverEntity.exists())) return notFound(c, 'Server not found.');
    const server = await serverEntity.getState();
    try {
      const caproverApiUrl = `${server.url}/api/v2/user/apps/appdefinitions`;
      const response = await fetch(caproverApiUrl, {
        method: 'GET',
        headers: { 'x-captain-auth': server.token, 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`CapRover API error for server ${server.name}: ${response.status} ${errorText}`);
        return c.json({ success: false, error: `Failed to fetch apps from CapRover: ${response.statusText}` }, 502);
      }
      const data: CaproverApiAppsSuccessResponse | CaproverApiErrorResponse = await response.json();
      if (data.status !== 100) return bad(c, data.description || 'Unknown error from CapRover API');
      const apps = (data as CaproverApiAppsSuccessResponse).data.appDefinitions;
      return ok(c, apps);
    } catch (error) {
      console.error(`Error proxying to CapRover for server ${server.name}:`, error);
      return c.json({ success: false, error: 'Internal server error while contacting CapRover.' }, 500);
    }
  });
  // GET app details
  app.get('/api/servers/:serverId/apps/:appName', async (c) => {
    const { serverId, appName } = c.req.param();
    if (!isStr(serverId) || !isStr(appName)) return bad(c, 'Invalid server ID or app name.');
    const serverEntity = new CaproverServerEntity(c.env, serverId);
    if (!(await serverEntity.exists())) return notFound(c, 'Server not found.');
    const server = await serverEntity.getState();
    try {
      const caproverApiUrl = `${server.url}/api/v2/user/apps/appdefinitions/${appName}`;
      const response = await fetch(caproverApiUrl, {
        method: 'GET',
        headers: { 'x-captain-auth': server.token, 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        return c.json({ success: false, error: `Failed to fetch app details: ${response.statusText}` }, 502);
      }
      const data: CaproverApiAppDetailsSuccessResponse | CaproverApiErrorResponse = await response.json();
      if (data.status !== 100) return bad(c, data.description || 'Unknown error from CapRover API');
      return ok(c, (data as CaproverApiAppDetailsSuccessResponse).data);
    } catch (error) {
      console.error(`Error proxying to CapRover for app details on server ${server.name}:`, error);
      return c.json({ success: false, error: 'Internal server error while contacting CapRover.' }, 500);
    }
  });
  // POST to deploy a marketplace app
  app.post('/api/servers/:serverId/deploy', async (c) => {
    const serverId = c.req.param('serverId');
    if (!isStr(serverId)) return bad(c, 'Invalid server ID.');
    const { appName, templateId } = (await c.req.json()) as { appName?: string; templateId?: string };
    if (!isStr(appName) || !isStr(templateId)) return bad(c, 'appName and templateId are required.');
    const serverEntity = new CaproverServerEntity(c.env, serverId);
    if (!(await serverEntity.exists())) return notFound(c, 'Server not found.');
    const server = await serverEntity.getState();
    try {
      const caproverApiUrl = `${server.url}/api/v2/user/apps/oneclick`;
      const response = await fetch(caproverApiUrl, {
        method: 'POST',
        headers: { 'x-captain-auth': server.token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName, templateId }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`CapRover deploy error for server ${server.name}: ${response.status} ${errorText}`);
        return c.json({ success: false, error: `Deployment failed: ${response.statusText}` }, 502);
      }
      const data: CaproverApiActionSuccessResponse | CaproverApiErrorResponse = await response.json();
      if (data.status !== 100) return bad(c, data.description || 'Unknown deployment error from CapRover API');
      return ok(c, { message: data.description });
    } catch (error) {
      console.error(`Error proxying deploy request to CapRover for server ${server.name}:`, error);
      return c.json({ success: false, error: 'Internal server error while contacting CapRover.' }, 500);
    }
  });
  // POST to restart an app
  app.post('/api/servers/:serverId/apps/:appName/restart', async (c) => {
    const { serverId, appName } = c.req.param();
    if (!isStr(serverId) || !isStr(appName)) return bad(c, 'Invalid server ID or app name.');
    const serverEntity = new CaproverServerEntity(c.env, serverId);
    if (!(await serverEntity.exists())) return notFound(c, 'Server not found.');
    const server = await serverEntity.getState();
    try {
      const caproverApiUrl = `${server.url}/api/v2/user/apps/appdefinitions/restart`;
      const response = await fetch(caproverApiUrl, {
        method: 'POST',
        headers: { 'x-captain-auth': server.token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        return c.json({ success: false, error: `Restart failed: ${errorText}` }, 502);
      }
      const data: CaproverApiActionSuccessResponse | CaproverApiErrorResponse = await response.json();
      if (data.status !== 100) return bad(c, data.description || 'Unknown restart error from CapRover API');
      return ok(c, { message: data.description });
    } catch (error) {
      return c.json({ success: false, error: 'Internal server error while contacting CapRover.' }, 500);
    }
  });
  // DELETE an app
  app.delete('/api/servers/:serverId/apps/:appName', async (c) => {
    const { serverId, appName } = c.req.param();
    if (!isStr(serverId) || !isStr(appName)) return bad(c, 'Invalid server ID or app name.');
    const serverEntity = new CaproverServerEntity(c.env, serverId);
    if (!(await serverEntity.exists())) return notFound(c, 'Server not found.');
    const server = await serverEntity.getState();
    try {
      const caproverApiUrl = `${server.url}/api/v2/user/apps/appdefinitions/delete`;
      const response = await fetch(caproverApiUrl, {
        method: 'POST', // CapRover's delete endpoint uses POST
        headers: { 'x-captain-auth': server.token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        return c.json({ success: false, error: `Delete failed: ${errorText}` }, 502);
      }
      const data: CaproverApiActionSuccessResponse | CaproverApiErrorResponse = await response.json();
      if (data.status !== 100) return bad(c, data.description || 'Unknown delete error from CapRover API');
      return ok(c, { message: data.description });
    } catch (error) {
      return c.json({ success: false, error: 'Internal server error while contacting CapRover.' }, 500);
    }
  });
  // GET app logs
  app.get('/api/servers/:serverId/apps/:appName/logs', async (c) => {
    const { serverId, appName } = c.req.param();
    if (!isStr(serverId) || !isStr(appName)) return bad(c, 'Invalid server ID or app name.');
    const serverEntity = new CaproverServerEntity(c.env, serverId);
    if (!(await serverEntity.exists())) return notFound(c, 'Server not found.');
    const server = await serverEntity.getState();
    try {
      const caproverApiUrl = `${server.url}/api/v2/user/apps/appData/${appName}`;
      const response = await fetch(caproverApiUrl, {
        method: 'GET',
        headers: { 'x-captain-auth': server.token },
      });
      if (!response.ok) {
        return c.json({ success: false, error: `Failed to fetch logs: ${response.statusText}` }, 502);
      }
      const data: CaproverApiLogsSuccessResponse | CaproverApiErrorResponse = await response.json();
      if (data.status !== 100) return bad(c, data.description || 'Unknown error from CapRover API');
      return ok(c, (data as CaproverApiLogsSuccessResponse).data);
    } catch (error) {
      return c.json({ success: false, error: 'Internal server error while contacting CapRover.' }, 500);
    }
  });
  // POST to scale an app
  app.post('/api/servers/:serverId/apps/:appName/scale', async (c) => {
    const { serverId, appName } = c.req.param();
    const { instanceCount } = await c.req.json<{ instanceCount?: number }>();
    if (!isStr(serverId) || !isStr(appName) || typeof instanceCount !== 'number' || instanceCount < 0) {
      return bad(c, 'Invalid server ID, app name, or instance count.');
    }
    const serverEntity = new CaproverServerEntity(c.env, serverId);
    if (!(await serverEntity.exists())) return notFound(c, 'Server not found.');
    const server = await serverEntity.getState();
    try {
      const caproverApiUrl = `${server.url}/api/v2/user/apps/appdefinitions/update`;
      const response = await fetch(caproverApiUrl, {
        method: 'POST',
        headers: { 'x-captain-auth': server.token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName, instanceCount }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        return c.json({ success: false, error: `Scaling failed: ${errorText}` }, 502);
      }
      const data: CaproverApiActionSuccessResponse | CaproverApiErrorResponse = await response.json();
      if (data.status !== 100) return bad(c, data.description || 'Unknown scaling error from CapRover API');
      return ok(c, { message: data.description });
    } catch (error) {
      return c.json({ success: false, error: 'Internal server error while contacting CapRover.' }, 500);
    }
  });
}