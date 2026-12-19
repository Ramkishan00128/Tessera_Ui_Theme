import { useState } from 'react';
import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  LoadingState,
  Notification,
  NotificationCenter,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Stack,
  Text,
  useToast,
} from '@tessera-ui/components';
import { AlertCircleIcon, PlusIcon, SearchIcon, TrashIcon } from '@tessera-ui/icons';
import { ComponentDocCard } from './ShowcaseShell.tsx';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

const matchesFilter = (q: string, name: string, summary: string) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return name.toLowerCase().includes(needle) || summary.toLowerCase().includes(needle);
};

interface InboxItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  tone: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  unread: boolean;
  initials: string;
}

const INITIAL_INBOX: InboxItem[] = [
  {
    id: 'n1',
    title: 'Design tokens published',
    description: 'v0.1.0 semantic OKLCH ramp passed all contrast checks.',
    timestamp: '2m ago',
    tone: 'success',
    unread: true,
    initials: 'TK',
  },
  {
    id: 'n2',
    title: 'Accessibility suite completed',
    description: '55 component contracts verified against vitest-axe.',
    timestamp: '18m ago',
    tone: 'info',
    unread: true,
    initials: 'AX',
  },
  {
    id: 'n3',
    title: 'Bundle budget review',
    description: 'Components package bundle remained within 42 kB gzip.',
    timestamp: '1h ago',
    tone: 'neutral',
    unread: false,
    initials: 'CI',
  },
];

export function FeedbackShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const { toast, dismissAll } = useToast();
  const [workspaceName, setWorkspaceName] = useState('Tessera Core');
  const [drawerSide, setDrawerSide] = useState<'left' | 'right' | 'top' | 'bottom'>('right');
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [inbox, setInbox] = useState<InboxItem[]>(INITIAL_INBOX);
  const [loadingMode, setLoadingMode] = useState<'spinner' | 'skeleton'>('spinner');
  const [loadProgress, setLoadProgress] = useState(64);
  const [retrying, setRetrying] = useState(false);
  const [recovered, setRecovered] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    window.setTimeout(() => {
      setRetrying(false);
      setRecovered(true);
      toast({
        tone: 'success',
        title: 'Connection restored',
        description: 'Telemetry endpoint responded cleanly.',
      });
    }, 650);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {matchesFilter(filterQuery, 'Dialog', 'modal focus trap backdrop blur escape') && (
        <ComponentDocCard
          id="dialog"
          name="Dialog"
          category="Feedback"
          description="Accessible modal dialog with FocusScope trapping, backdrop blur scrim, and Escape/outside dismissal."
          motionPreset="dialogContent"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Dialog>
              <DialogTrigger className="ts-button ts-button--outline ts-button--sm">
                Open Standard Dialog
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Project Details</DialogTitle>
                  <DialogDescription>
                    Inspect active configuration metadata for this Tessera package.
                  </DialogDescription>
                </DialogHeader>
                <Text size="sm" tone="secondary">
                  Focus stays trapped inside until dismissed via Escape, scrim click, or action.
                </Text>
                <DialogFooter>
                  <DialogClose className="ts-button ts-button--solid ts-button--sm">
                    Done
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex flex-wrap items-center gap-3">
                <Dialog>
                  <DialogTrigger className="ts-button ts-button--solid ts-button--sm">
                    Rename Workspace
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Rename Workspace</DialogTitle>
                      <DialogDescription>
                        Update the display label shared across component tokens.
                      </DialogDescription>
                    </DialogHeader>
                    <FormField label="Workspace name" required>
                      <Input
                        value={workspaceName}
                        onChange={(e) => setWorkspaceName(e.target.value)}
                      />
                    </FormField>
                    <DialogFooter>
                      <DialogClose className="ts-button ts-button--outline ts-button--sm">
                        Cancel
                      </DialogClose>
                      <DialogClose
                        className="ts-button ts-button--solid ts-button--sm"
                        onClick={() =>
                          toast({
                            tone: 'success',
                            title: 'Workspace updated',
                            description: `Renamed to ${workspaceName}`,
                          })
                        }
                      >
                        Save Changes
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <Text role="caption">Active name: {workspaceName}</Text>
              </div>
            </Stack>
          }
          tsCode={`import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'AlertDialog', 'destructive confirm modal guard') && (
        <ComponentDocCard
          id="alert-dialog"
          name="AlertDialog"
          category="Feedback"
          description="Interruptive confirmation dialog blocking outside click dismissal until confirmed or canceled."
          motionPreset="dialogContent"
          surfaceVariant={surfaceVariant}
          defaultView={
            <AlertDialog>
              <AlertDialogTrigger className="ts-button ts-button--outline ts-button--sm">
                Reset Token Overrides
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset local overrides?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Custom radius and brand chroma adjustments will revert to preset defaults.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction variant="solid">Confirm Reset</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          }
          interactiveView={
            <AlertDialog>
              <AlertDialogTrigger className="ts-button ts-button--danger ts-button--sm">
                <TrashIcon size={14} />
                Revoke Deployment Key
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Revoke deployment key?</AlertDialogTitle>
                  <AlertDialogDescription>
                    CI pipelines using this token will immediately stop publishing artifacts.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Key</AlertDialogCancel>
                  <AlertDialogAction
                    variant="danger"
                    onClick={() =>
                      toast({
                        tone: 'danger',
                        title: 'Key revoked',
                        description: 'Issued immediate invalidation across edge nodes.',
                      })
                    }
                  >
                    Revoke Key
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          }
          tsCode={`import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Drawer', 'slide panel left right top bottom') && (
        <ComponentDocCard
          id="drawer"
          name="Drawer"
          category="Feedback"
          description="Directional slide-over panel anchored to left, right, top, or bottom edges."
          motionPreset="drawerSlide"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Drawer>
              <DrawerTrigger className="ts-button ts-button--outline ts-button--sm">
                Open Right Drawer
              </DrawerTrigger>
              <DrawerContent side="right">
                <DrawerHeader>
                  <DrawerTitle>Inspector Panel</DrawerTitle>
                  <DrawerDescription>Token bindings and live contrast audit.</DrawerDescription>
                </DrawerHeader>
                <Text size="sm" tone="secondary" className="py-4">
                  Drawer panels trap keyboard focus and dismiss on Escape or scrim click.
                </Text>
                <DrawerFooter>
                  <DrawerClose className="ts-button ts-button--outline ts-button--sm">
                    Close
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          }
          variantsView={
            <div className="flex flex-wrap gap-2">
              {(['left', 'right', 'top', 'bottom'] as const).map((side) => (
                <Drawer key={side}>
                  <DrawerTrigger className="ts-button ts-button--outline ts-button--sm capitalize">
                    {side}
                  </DrawerTrigger>
                  <DrawerContent side={side}>
                    <DrawerHeader>
                      <DrawerTitle className="capitalize">{side} Drawer</DrawerTitle>
                      <DrawerDescription>Slide-over from viewport {side} edge.</DrawerDescription>
                    </DrawerHeader>
                    <DrawerFooter>
                      <DrawerClose className="ts-button ts-button--solid ts-button--sm">
                        Close
                      </DrawerClose>
                    </DrawerFooter>
                  </DrawerContent>
                </Drawer>
              ))}
            </div>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex flex-wrap gap-2">
                {(['left', 'right', 'top', 'bottom'] as const).map((side) => (
                  <Button
                    key={side}
                    size="sm"
                    variant={drawerSide === side ? 'solid' : 'outline'}
                    onClick={() => setDrawerSide(side)}
                  >
                    Side: {side}
                  </Button>
                ))}
              </div>
              <div>
                <Drawer>
                  <DrawerTrigger className="ts-button ts-button--secondary ts-button--sm">
                    Launch {drawerSide} Drawer
                  </DrawerTrigger>
                  <DrawerContent side={drawerSide}>
                    <DrawerHeader>
                      <DrawerTitle className="capitalize">
                        {drawerSide} Workspace Drawer
                      </DrawerTitle>
                      <DrawerDescription>
                        Adaptive overlay respecting reduced-motion preferences.
                      </DrawerDescription>
                    </DrawerHeader>
                    <DrawerFooter>
                      <DrawerClose className="ts-button ts-button--solid ts-button--sm">
                        Done
                      </DrawerClose>
                    </DrawerFooter>
                  </DrawerContent>
                </Drawer>
              </div>
            </Stack>
          }
          tsCode={`import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle } from '@tessera-ui/components';\n\n<DrawerContent side="right">...</DrawerContent>`}
        />
      )}

      {matchesFilter(filterQuery, 'Popover', 'floating surface anchor collision') && (
        <ComponentDocCard
          id="popover"
          name="Popover"
          category="Feedback"
          description="Origin-aware floating surface with Floating UI collision placement and FocusScope."
          motionPreset="popoverOrigin"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Popover>
              <PopoverTrigger className="ts-button ts-button--outline ts-button--sm">
                Open Popover
              </PopoverTrigger>
              <PopoverContent>
                <Stack gap="xs">
                  <Text role="label" size="sm">
                    Token Dimensions
                  </Text>
                  <Text size="sm" tone="secondary">
                    Controls align on a 4px spatial baseline grid.
                  </Text>
                </Stack>
              </PopoverContent>
            </Popover>
          }
          interactiveView={
            <Popover>
              <PopoverTrigger className="ts-button ts-button--solid ts-button--sm">
                Quick Grid Config
              </PopoverTrigger>
              <PopoverContent>
                <Stack gap="sm">
                  <Text role="label" size="sm">
                    Column Offset
                  </Text>
                  <Input defaultValue="16px" aria-label="Column offset" />
                  <div className="flex justify-end">
                    <PopoverClose className="ts-button ts-button--outline ts-button--sm">
                      Apply
                    </PopoverClose>
                  </div>
                </Stack>
              </PopoverContent>
            </Popover>
          }
          tsCode={`import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Toast', 'snackbar live region undo pause') && (
        <ComponentDocCard
          id="toast"
          name="Toast"
          category="Feedback"
          description="Live-region toast queue with hover/focus timer pause, undo actions, and toastSlide motion."
          motionPreset="toastSlide"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast({
                  title: 'Build completed',
                  description: 'Zero errors across 8 workspace packages.',
                })
              }
            >
              Show Neutral Toast
            </Button>
          }
          variantsView={
            <div className="flex flex-wrap gap-2">
              {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
                <Button
                  key={tone}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast({
                      tone,
                      title: `${tone.charAt(0).toUpperCase() + tone.slice(1)} notification`,
                      description: `Dispatched with tone="${tone}".`,
                    })
                  }
                >
                  {tone}
                </Button>
              ))}
            </div>
          }
          interactiveView={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="solid"
                onClick={() =>
                  toast({
                    tone: 'info',
                    title: 'Component archived',
                    description: 'Click Undo before timer expires or hover to pause.',
                    action: {
                      label: 'Undo',
                      onClick: () =>
                        toast({
                          tone: 'success',
                          title: 'Restored',
                          description: 'Archive action was reverted.',
                        }),
                    },
                  })
                }
              >
                Dispatch Undo Toast
              </Button>
              <Button size="sm" variant="ghost" onClick={dismissAll}>
                Clear All
              </Button>
            </div>
          }
          tsCode={`import { ToastProvider, useToast } from '@tessera-ui/components';\n\nconst { toast } = useToast();\ntoast({ tone: 'success', title: 'Saved', action: { label: 'Undo', onClick: revert } });`}
        />
      )}

      {matchesFilter(filterQuery, 'Notification', 'inbox unread center mark read') && (
        <ComponentDocCard
          id="notification"
          name="Notification"
          category="Feedback"
          description="Structured inbox items and NotificationCenter list with unread state and tabular timestamps."
          surfaceVariant={surfaceVariant}
          defaultView={
            <Notification
              tone="info"
              unread
              title="Release candidate tagged"
              description="Tessera v0.1.0-rc.1 passed browser smoke verification."
              timestamp="4m ago"
              avatar={
                <Avatar size="sm">
                  <AvatarFallback>RC</AvatarFallback>
                </Avatar>
              }
            />
          }
          interactiveView={
            <Stack gap="sm">
              <NotificationCenter
                title={`Inbox (${inbox.filter((i) => i.unread).length} unread)`}
                onMarkAllRead={
                  inbox.some((i) => i.unread)
                    ? () => setInbox((prev) => prev.map((item) => ({ ...item, unread: false })))
                    : undefined
                }
              >
                {inbox.map((item) => (
                  <Notification
                    key={item.id}
                    title={item.title}
                    description={item.description}
                    timestamp={item.timestamp}
                    tone={item.tone}
                    unread={item.unread}
                    avatar={
                      <Avatar size="sm">
                        <AvatarFallback>{item.initials}</AvatarFallback>
                      </Avatar>
                    }
                    onMarkRead={() =>
                      setInbox((prev) =>
                        prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
                      )
                    }
                    onDismiss={() => setInbox((prev) => prev.filter((n) => n.id !== item.id))}
                  />
                ))}
              </NotificationCenter>
              {inbox.length < INITIAL_INBOX.length && (
                <div>
                  <Button size="sm" variant="outline" onClick={() => setInbox(INITIAL_INBOX)}>
                    Restore Inbox
                  </Button>
                </div>
              )}
            </Stack>
          }
          tsCode={`import { Notification, NotificationCenter } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Alert', 'banner status subtle outline solid dismissible') && (
        <ComponentDocCard
          id="alert"
          name="Alert"
          category="Feedback"
          description="Inline semantic alert banners across subtle, outline, and solid treatments with dismissible support."
          surfaceVariant={surfaceVariant}
          defaultView={
            <Alert tone="info">
              <AlertTitle>Design tokens active</AlertTitle>
              <AlertDescription>
                Semantic surfaces inherit automatically from nearest ThemeScope.
              </AlertDescription>
            </Alert>
          }
          variantsView={
            <Stack gap="sm">
              <Alert tone="success" variant="subtle">
                <AlertTitle>Subtle success</AlertTitle>
                <AlertDescription>All contrast pairs meet WCAG 2.2 AA.</AlertDescription>
              </Alert>
              <Alert tone="warning" variant="outline">
                <AlertTitle>Outline warning</AlertTitle>
                <AlertDescription>Custom theme overrides default border radius.</AlertDescription>
              </Alert>
              <Alert tone="danger" variant="solid">
                <AlertTitle>Solid danger</AlertTitle>
                <AlertDescription>Required peer dependency is out of range.</AlertDescription>
              </Alert>
            </Stack>
          }
          interactiveView={
            alertDismissed ? (
              <Button size="sm" variant="outline" onClick={() => setAlertDismissed(false)}>
                Restore Dismissed Alert
              </Button>
            ) : (
              <Alert tone="warning" dismissible onDismiss={() => setAlertDismissed(true)}>
                <AlertTitle>Pending schema migration</AlertTitle>
                <AlertDescription>
                  Update theme exports before deploying v0.2.0 presets.
                </AlertDescription>
                <AlertActions>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast({ title: 'Migration guide opened' })}
                  >
                    Review Notes
                  </Button>
                </AlertActions>
              </Alert>
            )
          }
          tsCode={`import { Alert, AlertTitle, AlertDescription, AlertActions } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'EmptyState', 'empty dataset zero state callout') && (
        <ComponentDocCard
          id="empty-state"
          name="EmptyState"
          category="Feedback"
          description="Zero-data surface with icon emblem, concise guidance, and primary/secondary actions."
          surfaceVariant={surfaceVariant}
          defaultView={
            <EmptyState
              title="No saved presets yet"
              description="Save a custom OKLCH palette configuration to share across apps."
              action={
                <Button size="sm" variant="solid" leadingIcon={<PlusIcon size={14} />}>
                  New Preset
                </Button>
              }
            />
          }
          variantsView={
            <EmptyState
              size="sm"
              surface="muted"
              icon={<SearchIcon size={20} />}
              title="No matching tokens"
              description="Try clearing your search filter."
            />
          }
          interactiveView={
            <EmptyState
              title="No archived snapshots"
              description="Snapshots appear here whenever you export a theme checkpoint."
              action={
                <Button
                  size="sm"
                  variant="solid"
                  onClick={() =>
                    toast({
                      tone: 'success',
                      title: 'Snapshot created',
                      description: 'Saved checkpoint #01.',
                    })
                  }
                >
                  Create Checkpoint
                </Button>
              }
              secondaryAction={
                <Button size="sm" variant="ghost">
                  Learn more
                </Button>
              }
            />
          }
          tsCode={`import { EmptyState } from '@tessera-ui/components';\n\n<EmptyState title="No items" action={<Button>Create</Button>} />`}
        />
      )}

      {matchesFilter(filterQuery, 'LoadingState', 'busy spinner skeleton progress') && (
        <ComponentDocCard
          id="loading-state"
          name="LoadingState"
          category="Feedback"
          description="Accessible aria-busy status container supporting live spinner+progress and structural skeleton modes."
          surfaceVariant={surfaceVariant}
          defaultView={
            <LoadingState
              title="Compiling design tokens"
              description="Generating semantic CSS variables for active color schemes."
              progress={72}
            />
          }
          variantsView={<LoadingState mode="skeleton" surface="muted" />}
          interactiveView={
            <Stack gap="sm">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant={loadingMode === 'spinner' ? 'solid' : 'outline'}
                  onClick={() => setLoadingMode('spinner')}
                >
                  Spinner Mode
                </Button>
                <Button
                  size="sm"
                  variant={loadingMode === 'skeleton' ? 'solid' : 'outline'}
                  onClick={() => setLoadingMode('skeleton')}
                >
                  Skeleton Mode
                </Button>
                {loadingMode === 'spinner' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setLoadProgress((p) => (p >= 100 ? 20 : p + 16))}
                  >
                    Advance ({loadProgress}%)
                  </Button>
                )}
              </div>
              <LoadingState
                mode={loadingMode}
                title="Syncing component catalog"
                description="Validating accessibility metadata across packages."
                progress={loadingMode === 'spinner' ? loadProgress : undefined}
              />
            </Stack>
          }
          tsCode={`import { LoadingState } from '@tessera-ui/components';\n\n<LoadingState mode="skeleton" />`}
        />
      )}

      {matchesFilter(filterQuery, 'ErrorState', 'error boundary retry details code') && (
        <ComponentDocCard
          id="error-state"
          name="ErrorState"
          category="Feedback"
          description="Accessible alert view with error code, expandable diagnostic details, and retry loading state."
          surfaceVariant={surfaceVariant}
          defaultView={
            <ErrorState
              code="ERR_TOKEN_SYNC"
              title="Unable to sync theme registry"
              description="The remote registry returned a gateway timeout."
              onRetry={() => {}}
            />
          }
          interactiveView={
            recovered ? (
              <Alert tone="success">
                <AlertTitle>Recovered cleanly</AlertTitle>
                <AlertDescription>
                  ErrorState retry handler resolved without reload.
                </AlertDescription>
                <AlertActions>
                  <Button size="sm" variant="outline" onClick={() => setRecovered(false)}>
                    Simulate Error Again
                  </Button>
                </AlertActions>
              </Alert>
            ) : (
              <ErrorState
                code="ERR_503"
                title="Preview server unavailable"
                description="Click Try again to run an asynchronous recovery sequence."
                details={`Error: Upstream timeout after 3000ms\n  at fetchThemeManifest (/packages/themes/src/io.ts:48:11)`}
                retrying={retrying}
                onRetry={handleRetry}
                secondaryAction={
                  <Button size="sm" variant="ghost" leadingIcon={<AlertCircleIcon size={14} />}>
                    Report Issue
                  </Button>
                }
              />
            )
          }
          tsCode={`import { ErrorState } from '@tessera-ui/components';\n\n<ErrorState code="ERR_503" details={stack} onRetry={retry} />`}
        />
      )}
    </div>
  );
}
