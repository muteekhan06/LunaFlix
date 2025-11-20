/** Minimal Internet Archive helper to look for files by title/id.
 * Uses Internet Archive search API: https://archive.org/advancedsearch.php
 */
export async function findArchiveStreams(title: string) {
  try {
    const q = encodeURIComponent(`title:${title} AND mediatype:(movies OR movies_tv OR moving_image)`)
    const url = `https://archive.org/advancedsearch.php?q=${q}&fl[]=identifier&fl[]=title&fl[]=mediatype&output=json&rows=5`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`archive status ${res.status}`)
    const json = await res.json()
    const docs = json.response?.docs || []
    const streams = docs.map((d: any) => ({ source: 'archive', url: `https://archive.org/download/${d.identifier}/${d.identifier}.mp4`, quality: '480p', title: d.title }))
    return streams
  } catch (e) {
    throw e
  }
}

export default { findArchiveStreams }
