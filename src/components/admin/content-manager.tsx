'use client'

// Shared manager for ordered, image-led content: hero slides and services.
// All mutations go through the existing protected Server Actions, which
// are passed in as props from the server page.

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, X } from 'lucide-react'
import { ConfirmButton, IconButton, ImageInput, Spinner, Toggle, notify, type ActionResult } from './controls'
import { Badge, EmptyPanel, Panel, buttonPrimary, buttonSecondary, inputClass, labelClass } from './ui'

export type ContentItem = {
    id: string
    title: string | null
    body: string | null
    imageSrc: string | null
    isActive: boolean
    displayOrder: number
}

type Actions = {
    create: (prev: { error?: string; success?: string }, formData: FormData) => Promise<ActionResult>
    update: (id: string, formData: FormData) => Promise<ActionResult>
    setActive: (id: string, isActive: boolean) => Promise<ActionResult>
    reorder: (ids: string[]) => Promise<ActionResult>
    remove: (id: string) => Promise<ActionResult>
}

type Config = {
    noun: string
    bodyField: 'subtitle' | 'description'
    bodyLabel: string
    titleRequired: boolean
    imageRequired: boolean
    imageAspect: string
    imageHint: string
    bodyRows: number
}

export function ContentManager({ items, actions, config }: { items: ContentItem[]; actions: Actions; config: Config }) {
    const router = useRouter()
    const [list, setList] = useState(items)
    const [editing, setEditing] = useState<string | null>(null)
    const [creating, setCreating] = useState(items.length === 0)
    const [reordering, startReorder] = useTransition()

    const [prevItems, setPrevItems] = useState(items)
    if (items !== prevItems) {
        setPrevItems(items)
        setList(items)
    }

    function move(index: number, delta: number) {
        const target = index + delta
        if (target < 0 || target >= list.length) return
        const next = [...list]
        ;[next[index], next[target]] = [next[target], next[index]]
        const previous = list
        setList(next)
        startReorder(async () => {
            const ok = notify(await actions.reorder(next.map(item => item.id)), 'Order updated.')
            if (!ok) setList(previous)
            router.refresh()
        })
    }

    return (
        <div className="space-y-6">
            {creating ? (
                <Panel
                    title={`New ${config.noun}`}
                    actions={list.length > 0 && <IconButton label="Close" onClick={() => setCreating(false)}><X size={16} /></IconButton>}
                >
                    <ItemForm
                        config={config}
                        displayOrder={list.length}
                        submitLabel={`Add ${config.noun}`}
                        onSubmit={async formData => {
                            const ok = notify(await actions.create({}, formData))
                            if (ok) {
                                setCreating(false)
                                router.refresh()
                            }
                            return ok
                        }}
                    />
                </Panel>
            ) : (
                <button type="button" className={buttonPrimary} onClick={() => setCreating(true)}>
                    <Plus size={16} /> Add {config.noun}
                </button>
            )}

            {list.length === 0 ? (
                <EmptyPanel title={`No ${config.noun}s yet`}>Add your first one above. Only active items appear on the website.</EmptyPanel>
            ) : (
                <ol className={`space-y-3 ${reordering ? 'opacity-70' : ''}`}>
                    {list.map((item, index) => (
                        <li key={item.id} className="border border-line bg-white">
                            <div className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3 sm:contents">
                                    <div className="flex flex-col sm:order-first">
                                        <IconButton label="Move up" onClick={() => move(index, -1)} disabled={index === 0 || reordering}>
                                            <ArrowUp size={15} />
                                        </IconButton>
                                        <IconButton label="Move down" onClick={() => move(index, 1)} disabled={index === list.length - 1 || reordering}>
                                            <ArrowDown size={15} />
                                        </IconButton>
                                    </div>
                                    <div className={`relative w-28 shrink-0 overflow-hidden bg-paper sm:w-36 ${config.imageAspect}`}>
                                        {item.imageSrc ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={item.imageSrc} alt="" loading="lazy" className="h-full w-full object-cover" />
                                        ) : (
                                            <span className="absolute inset-0 flex items-center justify-center text-[0.7rem] text-stone">No image</span>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1 sm:hidden">
                                        <ItemSummary item={item} index={index} noun={config.noun} />
                                    </div>
                                </div>
                                <div className="hidden min-w-0 flex-1 sm:block">
                                    <ItemSummary item={item} index={index} noun={config.noun} />
                                </div>
                                <div className="flex items-center justify-between gap-2 border-t border-line pt-3 sm:justify-end sm:border-0 sm:pt-0">
                                    <ActiveToggle item={item} setActive={actions.setActive} />
                                    <div className="flex items-center">
                                        <IconButton label="Edit" onClick={() => setEditing(editing === item.id ? null : item.id)}>
                                            <Pencil size={15} /> <span className="text-xs">Edit</span>
                                        </IconButton>
                                        <ConfirmButton
                                            iconOnly
                                            label={`Delete ${config.noun}`}
                                            confirmLabel="Delete?"
                                            onConfirm={async () => {
                                                const ok = notify(await actions.remove(item.id))
                                                if (ok) {
                                                    setList(prev => prev.filter(i => i.id !== item.id))
                                                    router.refresh()
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {editing === item.id && (
                                <div className="border-t border-line bg-ivory/60 p-4 sm:p-5">
                                    <ItemForm
                                        config={config}
                                        item={item}
                                        displayOrder={index}
                                        submitLabel="Save changes"
                                        onCancel={() => setEditing(null)}
                                        onSubmit={async formData => {
                                            const ok = notify(await actions.update(item.id, formData))
                                            if (ok) {
                                                setEditing(null)
                                                router.refresh()
                                            }
                                            return ok
                                        }}
                                    />
                                </div>
                            )}
                        </li>
                    ))}
                </ol>
            )}
        </div>
    )
}

function ItemSummary({ item, index, noun }: { item: ContentItem; index: number; noun: string }) {
    return (
        <>
            <div className="flex items-center gap-2">
                <span className="text-xs tabular-nums text-stone">{String(index + 1).padStart(2, '0')}</span>
                <Badge tone={item.isActive ? 'success' : 'neutral'}>{item.isActive ? 'Active' : 'Hidden'}</Badge>
            </div>
            <p className="mt-1 truncate font-serif text-lg leading-tight">{item.title || <span className="text-stone">Untitled {noun}</span>}</p>
            {item.body && <p className="mt-0.5 line-clamp-2 text-xs text-stone">{item.body}</p>}
        </>
    )
}

function ActiveToggle({ item, setActive }: { item: ContentItem; setActive: Actions['setActive'] }) {
    const router = useRouter()
    const [checked, setChecked] = useState(item.isActive)
    const [pending, startTransition] = useTransition()

    const [prevActive, setPrevActive] = useState(item.isActive)
    if (item.isActive !== prevActive) {
        setPrevActive(item.isActive)
        setChecked(item.isActive)
    }

    return (
        <label className="flex items-center gap-2 text-xs text-stone">
            <Toggle
                label={checked ? 'Deactivate' : 'Activate'}
                checked={checked}
                disabled={pending}
                onChange={next => {
                    setChecked(next)
                    startTransition(async () => {
                        const ok = notify(await setActive(item.id, next))
                        if (!ok) setChecked(!next)
                        router.refresh()
                    })
                }}
            />
            <span className="sm:hidden">{checked ? 'Active' : 'Hidden'}</span>
        </label>
    )
}

function ItemForm({
    config,
    item,
    displayOrder,
    submitLabel,
    onSubmit,
    onCancel,
}: {
    config: Config
    item?: ContentItem
    displayOrder: number
    submitLabel: string
    onSubmit: (formData: FormData) => Promise<boolean>
    onCancel?: () => void
}) {
    const [pending, startTransition] = useTransition()
    const [formKey, setFormKey] = useState(0)

    return (
        <form
            key={formKey}
            action={formData => {
                startTransition(async () => {
                    const ok = await onSubmit(formData)
                    if (ok && !item) setFormKey(k => k + 1)
                })
            }}
            className="grid gap-5 md:grid-cols-[minmax(0,16rem)_1fr]"
        >
            <div>
                <span className={labelClass}>Image{config.imageRequired ? ' *' : ''}</span>
                <ImageInput
                    name="image"
                    currentSrc={item?.imageSrc}
                    required={config.imageRequired}
                    aspect={config.imageAspect}
                    hint={config.imageHint}
                />
            </div>
            <div className="space-y-4">
                <div>
                    <label className={labelClass} htmlFor={`title-${item?.id ?? 'new'}`}>Title{config.titleRequired ? ' *' : ''}</label>
                    <input
                        id={`title-${item?.id ?? 'new'}`}
                        name="title"
                        required={config.titleRequired}
                        defaultValue={item?.title ?? ''}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass} htmlFor={`body-${item?.id ?? 'new'}`}>{config.bodyLabel}</label>
                    <textarea
                        id={`body-${item?.id ?? 'new'}`}
                        name={config.bodyField}
                        rows={config.bodyRows}
                        defaultValue={item?.body ?? ''}
                        className={`${inputClass} resize-y leading-relaxed`}
                    />
                </div>
                <input type="hidden" name="display_order" value={displayOrder} />
                <label className="flex items-center gap-2.5 text-sm">
                    <input
                        type="checkbox"
                        name="is_active"
                        value="true"
                        defaultChecked={item ? item.isActive : true}
                        className="h-4 w-4 accent-ink"
                    />
                    Show on the website
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                    <button type="submit" disabled={pending} className={buttonPrimary}>
                        {pending && <Spinner />} {submitLabel}
                    </button>
                    {onCancel && (
                        <button type="button" onClick={onCancel} className={buttonSecondary} disabled={pending}>Cancel</button>
                    )}
                </div>
            </div>
        </form>
    )
}
