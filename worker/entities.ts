/**
 * Entities for StratusDeck
 */
import { IndexedEntity } from "./core-utils";
import type { CaproverServer } from "@shared/types";
// CAPROVER SERVER ENTITY
export class CaproverServerEntity extends IndexedEntity<CaproverServer> {
  static readonly entityName = "caproverServer";
  static readonly indexName = "caproverServers";
  static readonly initialState: CaproverServer = { id: "", name: "", url: "", token: "" };
}