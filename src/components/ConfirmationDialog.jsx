"use client";

import { AlertDialog, Button, Spinner } from "@heroui/react";

export function ConfirmationDialog({
  isOpen,
  onOpenChange,
  title = "Confirm Action",
  description = "Are you sure you want to continue? This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  isLoading = false,
  onConfirm,
}) {
  return (
    <AlertDialog>
      <AlertDialog.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-[420px]">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>{title}</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">{description}</p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary" isDisabled={isLoading}>
                {cancelLabel}
              </Button>
              <Button variant="danger" isDisabled={isLoading} onPress={onConfirm}>
                {isLoading ? <Spinner color="current" size="sm" /> : null}
                {isLoading ? "Deleting..." : confirmLabel}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}
