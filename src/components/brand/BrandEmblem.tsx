import { LOGO_COLORS as C, LOGO_PATHS as P, LOGO_VIEWBOX } from './logoPaths'

/** The Ascension Group emblem, static. Size it with a height class. */
const BrandEmblem = ({ className }: { className?: string }) => (
  <svg viewBox={LOGO_VIEWBOX} className={className} aria-hidden="true" focusable="false">
    <path fill={C.hands} d={P.handLeft} />
    <path fill={C.hands} d={P.handRight} />
    <path fill={C.parent} d={P.parentBody} />
    <path fill={C.parent} d={P.parentHead} />
    <path fill={C.left} d={P.leftBody} />
    <path fill={C.left} d={P.leftHead} />
    <path fill={C.right} d={P.rightBody} />
    <path fill={C.right} d={P.rightHead} />
  </svg>
)

export default BrandEmblem
