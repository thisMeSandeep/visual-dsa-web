/**
 * The hero's background: six of the site's own structures (a tree, a linked pair, a graph, a
 * stack, an array, another tree) in their categories' colours, out of focus at different depths,
 * so the paper has a foreground and a distance. Placed, blurred and faded by `hero-fragments` in
 * tokens.css; wide screens only, where they sit clear of the headline. Pure decoration.
 */
export function HeroFragments() {
  return (
    <div
      aria-hidden
      className="hero-fragments pointer-events-none absolute inset-0 -z-10 max-lg:hidden"
    >
      <svg viewBox="0 0 150 110" className="h-28 w-36 text-cat-trees">
        <g fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2.2">
          <circle cx="75" cy="18" r="15" />
          <circle cx="35" cy="86" r="15" />
          <circle cx="115" cy="86" r="15" />
          <path d="M66 31 43 73M84 31l23 42" />
        </g>
      </svg>
      <svg viewBox="0 0 170 46" className="h-12 w-44 text-cat-linear">
        <g fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="6" width="54" height="34" rx="7" />
          <path d="M38 6v34" />
          <rect x="104" y="6" width="54" height="34" rx="7" />
          <path d="M140 6v34M47 23h50m-6-5 6 5-6 5" />
        </g>
      </svg>
      <svg viewBox="0 0 120 120" className="size-30 text-cat-graphs">
        <g fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2.2">
          <circle cx="20" cy="30" r="13" />
          <circle cx="96" cy="20" r="13" />
          <circle cx="62" cy="98" r="13" />
          <path d="M33 28l50-6M27 42l29 44M90 32 68 86" />
        </g>
      </svg>
      <svg viewBox="0 0 90 120" className="h-30 w-22 text-cat-linear">
        <g fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2.2">
          <rect x="10" y="10" width="70" height="26" rx="6" />
          <rect x="10" y="46" width="70" height="26" rx="6" />
          <rect x="10" y="82" width="70" height="26" rx="6" />
        </g>
      </svg>
      <svg viewBox="0 0 200 60" className="h-15 w-50 text-cat-algorithms">
        <g fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="10" width="44" height="44" rx="8" />
          <rect x="52" y="10" width="44" height="44" rx="8" />
          <rect x="102" y="10" width="44" height="44" rx="8" />
          <rect x="152" y="10" width="44" height="44" rx="8" />
        </g>
      </svg>
      <svg viewBox="0 0 110 100" className="h-25 w-28 text-cat-hashing">
        <g fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="2.2">
          <circle cx="55" cy="16" r="13" />
          <circle cx="20" cy="80" r="13" />
          <circle cx="90" cy="80" r="13" />
          <path d="M48 28 26 68M62 28l22 40" />
        </g>
      </svg>
    </div>
  );
}
