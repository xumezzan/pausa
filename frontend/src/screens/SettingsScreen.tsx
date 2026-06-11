import { Page } from "../components/Page";
import { BigActionButton } from "../components/BigActionButton";
import { useAppStore } from "../store/store";
import { isMockMode } from "../lib/api";

/** Настройки: приватность и управление парой. */
export function SettingsScreen() {
  const partner = useAppStore((s) => s.partner);
  const disconnectPartner = useAppStore((s) => s.disconnectPartner);
  const resetHistory = useAppStore((s) => s.resetHistory);
  const notify = useAppStore((s) => s.notify);

  return (
    <Page>
      <header className="pt-6 pb-5">
        <h1 className="text-2xl font-extrabold">Настройки</h1>
        {isMockMode && (
          <p className="text-[12px] text-muted mt-1">
            Demo-режим: данные хранятся только на этом устройстве.
          </p>
        )}
      </header>

      <h2 className="font-bold text-[15px] mb-3">Приватность</h2>
      <div className="bg-card rounded-3xl p-5 shadow-soft mb-4">
        <ul className="text-[14px] text-muted leading-relaxed list-disc pl-4 flex flex-col gap-1.5">
          <li>Партнёр видит только безопасный статус.</li>
          <li>Личные заметки и подробности не передаются.</li>
          <li>Историю можно удалить в любой момент.</li>
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <BigActionButton
          label="Удалить историю"
          sub="Статистика и check-in'ы будут очищены"
          emoji="🗑️"
          onClick={() => {
            resetHistory();
            notify("История удалена. Начинаем с чистого листа.");
          }}
        />
        {partner.connected && (
          <BigActionButton
            label="Отключить пару"
            sub="Партнёр перестанет видеть твой статус"
            emoji="🔌"
            variant="outline"
            onClick={() => {
              disconnectPartner();
              notify("Пара отключена. Ты можешь пригласить партнёра снова в любой момент.");
            }}
          />
        )}
      </div>

      <p className="text-[12px] text-muted text-center mt-8 leading-relaxed px-4">
        Pausa Couple — не медицинский сервис. Если вам тяжело и кажется, что вы можете причинить
        вред себе или другому, обратитесь к близкому человеку или специалисту.
      </p>
    </Page>
  );
}
