import { hook } from "../../core/dom";
import { AutoHideChrome } from "../../features/chrome/AutoHideChrome";
import { DockLabel } from "../../features/chrome/DockLabel";
import type { AppContext } from "../types";

/** Auto-hiding header and dock, the pin toggle and the dock's "you are here" line. */
export function initChrome({ use, scroll, store, i18n }: AppContext): void {
  use(
    hook("site-header"),
    (root) =>
      new AutoHideChrome(root, {
        dock: hook("dock"),
        pin: hook<HTMLButtonElement>("chrome-pin"),
        scroll,
        i18n,
      }),
  );
  use(hook("dock-label"), (root) => new DockLabel(root, store));
}
