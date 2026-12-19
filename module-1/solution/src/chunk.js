// Splits one Markdown document into chunks: one chunk per "## " section.
export function chunkMarkdown(markdown, source) {
  const [intro, ...sections] = markdown.replaceAll('\r\n', '\n').split(/^## /m)
  const title = intro.match(/^# (.+)$/m)?.[1].trim() ?? source

  return sections.map((section) => {
    const [heading, ...body] = section.split('\n')
    return {
      source,
      title: `${title} - ${heading.trim()}`,
      text: body.join('\n').trim(),
    }
  })
}
