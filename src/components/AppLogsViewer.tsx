import { useState, useEffect } from 'react';
import { Copy, RefreshCw, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
interface AppLogsViewerProps {
  appName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  fetchLogs: () => Promise<string | null>;
}
export function AppLogsViewer({ appName, isOpen, onOpenChange, fetchLogs }: AppLogsViewerProps) {
  const [logs, setLogs] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const handleFetchLogs = async () => {
    setIsLoading(true);
    try {
      const fetchedLogs = await fetchLogs();
      setLogs(fetchedLogs || 'No logs available.');
    } catch (error) {
      setLogs('Failed to fetch logs.');
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    if (isOpen) {
      handleFetchLogs();
    } else {
      setLogs(''); // Clear logs when dialog is closed
    }
  }, [isOpen]);
  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(logs);
    toast.success('Logs copied to clipboard!');
  };
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full h-[80vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>Logs for {appName}</DialogTitle>
        </DialogHeader>
        <div className="flex-grow min-h-0 bg-black rounded-md p-1">
          <ScrollArea className="h-full w-full">
            <pre className="text-xs text-white p-4 font-mono whitespace-pre-wrap break-all">
              <code>
                {isLoading && !logs ? 'Loading logs...' : logs}
              </code>
            </pre>
          </ScrollArea>
        </div>
        <DialogFooter className="flex-shrink-0 pt-4">
          <Button variant="outline" onClick={handleCopyToClipboard}>
            <Copy className="mr-2 h-4 w-4" />
            Copy
          </Button>
          <Button variant="outline" onClick={handleFetchLogs} disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}