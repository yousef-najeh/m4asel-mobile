import type { AlertButton } from "react-native";

export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    const dialog = document.createElement("dialog");
    dialog.dir = "rtl";
    dialog.style.cssText = "max-width:min(90vw,26rem);border:0;border-radius:16px;padding:24px;font:16px system-ui";
    const heading = document.createElement("h2");
    heading.textContent = title;
    dialog.setAttribute("aria-label", title);
    const body = document.createElement("p");
    body.textContent = message ?? "";
    dialog.append(heading, body);
    const choices: AlertButton[] = buttons?.length ? buttons : [{text:"حسناً"}];
    for (const choice of choices) {
      const button = document.createElement("button");
      button.textContent = choice.text ?? "حسناً";
      button.style.cssText = "padding:8px;margin:4px;font:inherit";
      button.onclick = () => { dialog.close(); choice.onPress?.(); };
      dialog.append(button);
    }
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  }
};
