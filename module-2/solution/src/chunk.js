// Splits one Markdown document into chunks: one chunk per "## " section.
export function chunkMarkdown(markdown, source) {
  // Cut the text at every line that starts with "## " (after unifying Windows line endings).
  // The first piece is the part above the first section, the others are the sections.
  const [intro, ...sections] = markdown.replaceAll('\r\n', '\n').split(/^## /m)

  // The document title is the "# " line. If there is none, use the file name.
  const title = intro.match(/^# (.+)$/m)?.[1].trim() ?? source

  return sections.map((section) => {
    // The first line of a section is its heading, the rest is its text.
    const [heading, ...body] = section.split('\n')
    return {
      source,
      title: `${title} - ${heading.trim()}`,
      text: body.join('\n').trim(),
    }
  })
}
