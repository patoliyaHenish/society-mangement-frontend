"use client";

import { forwardRef } from "react";
import Dialog from "@mui/material/Dialog";
import Grow from "@mui/material/Grow";
import type { TransitionProps } from "@mui/material/transitions";

const Transition = forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Grow ref={ref} {...props} />;
});

interface AnimatedModalProps {
  open: boolean;
  onClose?: () => void;
  maxWidthClass?: string;
  overflowVisible?: boolean;
  children: React.ReactNode;
}

export default function AnimatedModal({
  open,
  onClose,
  maxWidthClass = "max-w-2xl",
  overflowVisible = false,
  children,
}: AnimatedModalProps) {
  const muiMaxWidth =
    maxWidthClass.includes("max-w-sm") || maxWidthClass.includes("max-w-md")
      ? "xs"
      : "sm";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slots={{ transition: Transition }}
      maxWidth={muiMaxWidth}
      fullWidth
      slotProps={{
        paper: {
          className: "rounded-md p-6 shadow-xl",
          style: { borderRadius: "6px" },
          ...(overflowVisible ? { sx: { overflow: "visible" } } : {}),
        },
      }}
    >
      {children}
    </Dialog>
  );
}
