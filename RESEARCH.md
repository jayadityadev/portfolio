# Portfolio design study

I reviewed public portfolio markup and compared browser captures of five sites at 1320 × 820 and 390 × 844, both at the opening and after scrolling. The comparison focused on how quickly someone could identify the person, understand their work and reach a project or contact link.

| Reference | What stood out | Decision for this portfolio |
| --- | --- | --- |
| [Brittany Chiang](https://brittanychiang.com/) | The desktop identity stays in view as the experience column scrolls. On a phone that same identity leads straight into a single column. | Keep the role and the project action together. Give the work history a separate, scannable column on desktop. |
| [Rauno Freiberg](https://rauno.me/) | One oversized graphic and very little navigation make the opening distinctive. | Give the opening one interactive object and keep controls around it sparse. |
| [Dennis Snellenberg](https://dennissnellenberg.com/) | The portrait, large moving name and project imagery have different scroll speeds. | Tie the server layers and project cover motion to native scroll. Keep explanatory text still. |
| [Niccolò Miranda](https://www.niccolomiranda.com/) | Type, imagery and navigation all share a newspaper vocabulary. Mobile changes the hierarchy to fit the narrower frame. | Repeat the three-blade mark on the enclosure and masthead. Carry the materials into the covers and recompose the hero on small screens. |
| [Paco Coursey](https://paco.me/) | Short project summaries work as a readable index with little interface around them. | Provide a compact view with tools and project links alongside the visual gallery. |

The wider scan included [Awwwards' portfolio collection](https://www.awwwards.com/websites/portfolio/), [Bruno Simon](https://bruno-simon.com/), [Jesse Zhou](https://jesse-zhou.com/), [Josh Comeau](https://www.joshwcomeau.com/) and [Lee Robinson](https://leerob.com/). Immersive sites make exploration memorable. For an engineering hiring audience, the practical constraint is that a visitor should be able to open a case study or résumé immediately, even on a phone.

The server uses transparent renders from an original orthographic Blender scene. The browser interpolates their positions. Motion's [scroll API](https://motion.dev/docs/scroll) keeps the assembly reversible, and supported browsers carry a cover into its case study with a native view transition. Reduced motion keeps the open stack still and makes the assembly button respond instantly.

For the final interaction review I compared [Aaron Iker's grid and list control](https://dribbble.com/shots/10774461-Grid-List-view-toggle) and [slzdesign's developer portfolio](https://dribbble.com/shots/26014847-Portfolio) on Dribbble. The selected layout should be obvious even after motion stops. Here the switch has a sliding background and a pressed state, and each project's artwork moves to its own row. The phone list has no thumbnails, so its text stays readable through a short fade. The four case studies come before the calendar so a hiring manager can judge the work directly.

Design references included [Impeccable](https://github.com/pbakaus/impeccable), [Hallmark](https://github.com/Nutlope/hallmark), [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) and [Taste](https://github.com/Leonxlnx/taste-skill). The implementation uses its own typography settings, layout, illustrations and project copy. No third-party portfolio screenshots, code or assets ship in the site.
