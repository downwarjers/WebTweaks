import { useApp } from '../../services/appContext';

export function Toast() {
  const { ui } = useApp();
  const message = ui.toastMessage.value;

  if (!message) {
    return null;
  }

  return <div class="al-toast">{message}</div>;
}
