"use client";

import { useState } from "react";
import { PasswordField } from "@/components/password-field";
import { changePassword } from "../actions";
import { SaveForm } from "../save-form";

export function PasswordForm() {
  const [changed, setChanged] = useState(false);

  if (changed) {
    return (
      <p role="status">
        Your password is changed. Use the new one next time you sign in. Other devices using your
        account are signed out within an hour.
      </p>
    );
  }

  return (
    <SaveForm
      button="Change password"
      action={async (form) => {
        const result = await changePassword(form);
        if (!result.error) setChanged(true);
        return result;
      }}
    >
      <div className="grid gap-5">
        <PasswordField label="Current password" name="current" autoComplete="current-password" />
        <PasswordField
          label="New password"
          name="next"
          autoComplete="new-password"
          hint="At least 10 characters"
        />
      </div>
    </SaveForm>
  );
}