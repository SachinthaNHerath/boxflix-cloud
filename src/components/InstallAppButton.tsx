import { useState } from "react";
import { Download, Share, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { cn } from "@/lib/utils";

interface InstallAppButtonProps {
  variant?: "navbar" | "bottom";
  className?: string;
}

const InstallAppButton = ({ variant = "navbar", className }: InstallAppButtonProps) => {
  const { canInstall, isIOS, isInstalled, promptInstall } = usePwaInstall();
  const [showIOS, setShowIOS] = useState(false);

  if (isInstalled) return null;
  if (!canInstall && !isIOS) return null;

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOS(true);
    }
  };

  if (variant === "bottom") {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install Boxflix app"
          className={cn(
            "flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium text-highlight hover:text-foreground transition-colors",
            className,
          )}
        >
          <Download className="w-5 h-5" />
          <span>Install</span>
        </button>
        <IOSInstructions open={showIOS} onOpenChange={setShowIOS} />
      </>
    );
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={handleClick}
        className={cn("gap-2", className)}
      >
        <Download className="w-4 h-4" />
        <span className="hidden lg:inline">Install App</span>
        <span className="lg:hidden">Install</span>
      </Button>
      <IOSInstructions open={showIOS} onOpenChange={setShowIOS} />
    </>
  );
};

const IOSInstructions = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-sm">
      <DialogHeader>
        <DialogTitle>Install Boxflix</DialogTitle>
        <DialogDescription>
          iPhone / iPad වල Boxflix App එකක් විදියට add කරගන්න:
        </DialogDescription>
      </DialogHeader>
      <ol className="space-y-3 text-sm">
        <li className="flex items-start gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
            1
          </span>
          <span className="flex items-center gap-2">
            Safari toolbar එකේ <Share className="w-4 h-4 text-primary" /> <strong>Share</strong> button එක tap කරන්න.
          </span>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
            2
          </span>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" />
            <strong>Add to Home Screen</strong> තෝරන්න.
          </span>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
            3
          </span>
          <span>
            <strong>Add</strong> press කරන්න. Boxflix icon එක Home screen එකේ දැන් තියෙයි.
          </span>
        </li>
      </ol>
    </DialogContent>
  </Dialog>
);

export default InstallAppButton;