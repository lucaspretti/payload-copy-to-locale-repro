// Copy to locale publishes the target locale when it has never been saved (localizeStatus).
//   pnpm repro
// Creates a post published in en, then copies en to de the way the admin's "Copy to locale" does
// (copyDataFromLocale from @payloadcms/ui), and prints de's status before and after.
import { createLocalReq, getPayload } from 'payload'
import { copyDataFromLocale } from '@payloadcms/ui/utilities/copyDataFromLocale'
import config from '@payload-config'

const payload = await getPayload({ config })

const user = await payload.create({
  collection: 'users',
  data: { email: `repro-${Date.now()}@example.com`, password: 'repro-password' },
})

const post = await payload.create({
  collection: 'posts',
  data: { title: 'English title', _status: 'published' },
  locale: 'en',
})

const readDe = () =>
  payload.findByID({ collection: 'posts', id: post.id, locale: 'de', draft: false, fallbackLocale: false })

const before = await readDe()
console.log(`de before the copy: _status=${before._status}, title=${before.title ?? '(none)'}`)

await copyDataFromLocale({
  collectionSlug: 'posts',
  docID: post.id,
  fromLocale: 'en',
  toLocale: 'de',
  req: await createLocalReq({ user: { ...user, collection: 'users' } }, payload),
})

const after = await readDe()
console.log(`de after the copy:  _status=${after._status}, title=${after.title ?? '(none)'}`)
console.log(
  after._status === 'published'
    ? 'BUG: the copy was published. Expected de to stay a draft.'
    : 'OK: de stayed a draft.',
)

await payload.delete({ collection: 'posts', id: post.id })
await payload.delete({ collection: 'users', id: user.id })
process.exit(0)
