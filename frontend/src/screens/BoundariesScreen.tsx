import { Page } from "../components/Page";
import { ScreenHeader } from "../components/ScreenHeader";
import { BoundariesList } from "../components/BoundariesList";

/** «Наши правила»: договорённости пары. */
export function BoundariesScreen() {
  return (
    <Page>
      <ScreenHeader title="Наши правила" />
      <p className="text-muted text-[14px] mb-5 leading-relaxed">
        Это не запреты, а договорённости. Включайте те, которые подходят вам обоим.
      </p>
      <BoundariesList />
    </Page>
  );
}
