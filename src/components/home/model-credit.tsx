const linkClass = "underline underline-offset-2 hover:text-ink";

/** Credits the maker of Home's earbuds. The model's license (CC BY 4.0) requires this, so keep it while the model is in use. */
export function ModelCredit() {
  return (
    <p className="text-center text-xs text-ink-soft">
      Earbuds on Home based on{" "}
      <a href="https://sketchfab.com/3d-models/apple-airpods-gen-2-2dab5f8c8b6b43efbabe5c28f6b36dc5" target="_blank" rel="noreferrer" className={linkClass}>
        Apple AirPods Gen 2
      </a>{" "}
      by{" "}
      <a href="https://sketchfab.com/pinkpockettv" target="_blank" rel="noreferrer" className={linkClass}>
        pinkpocketTV
      </a>
      , changed for Setlist (
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className={linkClass}>
        CC BY 4.0
      </a>
      )
    </p>
  );
}
