# Jayaditya Dev’s engineering portfolio

## Problem statement

The Astro template presents a fictional engineer. Jayaditya needs a personal site for backend hiring teams that can replace his live portfolio without breaking shared contact and résumé links.

## Solution

Keep the industrial visual language, two-column hero and exploded server. Use Jayaditya’s AI infrastructure work to explain his backend experience. Give each project an engineering decision a reader can verify in the linked source.

## User stories

1. As a recruiter, I can identify Jayaditya’s location, availability and specialty on the homepage.
2. As a hiring manager, I can read about his retrieval and multi-agent work at 7HiddenLayers.
3. As an engineer, I can compare four projects and follow each case study to its repository.
4. As a teammate, I can see who implemented the backend of QuizGenAI.
5. As a reader, I can find his education, security and hackathon achievements, tools and interests.
6. As a recruiter, I can download his existing PDF or print the HTML résumé.
7. As a visitor, I can use Gmail, LinkedIn, GitHub or the existing public contact JSON.
8. As a visitor on a phone or keyboard, I can browse every project, switch layouts and open experience details.
9. As a motion-sensitive visitor, I can read the full site with reduced motion or scripts off.
10. As a reader sharing a project, I get a canonical production URL, a relevant title and a branded preview.

## Implementation decisions

- Use static Astro output, locally hosted type, native disclosures and the existing Motion library. Keep Instrument Sans, IBM Plex Mono, porcelain #f8f8f6, ink #18191b, steel #62666a, signal orange #ff571d and dark graphite #151617.
- Place the role at left beside the server, stack on phones, and preserve the original grid/list switch and print view. Prioritize server and project motion, with quieter scrolling and controls.
- Keep /resume.pdf and /api/contact.json compatible. Serve the HTML résumé at /resume/. Canonicals use https://jayadityadev.tech/.
- Use verified behavior from the public projects. Distinguish team work, prototype limitations and independently measured outcomes. Date the MRI project by its documented 2025 training run.
- Use Blender Cycles for new 3D assets. Inspect previews before integration. No interactive internship demo.
- Keep the gallery switch and experience disclosure reversible. Use a short fade when the compact phone list has no artwork. Respect changes to reduced motion during a transition.
- Use the live site's sketch and colour portrait for the two themes. Show a dated contribution calendar under the projects. Verify the public GitHub response at build time and use a dated local snapshot if unavailable. Keep a direct profile link.
- Let visitors copy the email or the production contact command. The command links to the local JSON, and clipboard failures leave the text selected for manual copying.

## Testing decisions

Test rendered pages and static responses through Playwright against production output. Verify independent content expectations, source links, metadata and file formats. Preserve existing tests for keyboard use, print, accessibility, no scripts, motion, navigation and responsive layouts. Inspect both themes at 360, 390, 768, 1024, 1440 and 1920 pixels and review motion frames. Use Chromium, Firefox and WebKit. Repo reviews verify implementation by inspection only.

## Out of scope

Edits to linked projects, investment or clinical performance claims, a new frontend framework and contact form infrastructure.

## Production delivery

Visitors should reach the canonical domain and www over verified HTTPS. On high-density phones the homepage should download smaller artwork, keep a sharp full-size viewer and minimize movement as fonts load. Returning visitors should reuse unchanged artwork. Maintainers should see automated build and browser results before releasing through the existing Vercel Git integration.

Check the rendered production build and HTTP responses. Compare cold and warm mobile visits at 390 CSS pixels and 3× density with the original 666 KB cold payload. Exercise all six routes, the existing contact JSON and résumé, both hostnames and the published cache policy.

## Further notes

Source snapshots reviewed for the first slice were QuantNiti c01e548, QuizGenAI 0ad1c10, Guardian-AI f47e735 and BrainTumorClassification 1da0eb6. The supplied public PDF remains the original document.
