import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import type { DonationFormValues, FoodCategory, FoodCondition, FormErrors } from '../types'
import { AREAS, CATEGORIES, CONDITIONS, UNITS } from '../data/constants'
import { useAuth } from '../context/AuthContext'
import { useFood } from '../context/FoodContext'
import { useToast } from '../context/ToastContext'
import { hoursFromNow, toLocalInputValue } from '../utils/format'
import EmptyState from '../components/EmptyState'
import FoodImage from '../components/FoodImage'

type Errors = FormErrors<DonationFormValues>

// Works out what is wrong with the form (an empty object = everything is fine)
function validate(values: DonationFormValues): Errors {
  const errors: Errors = {}

  if (values.name.trim().length < 3) errors.name = 'Food name must be at least 3 characters.'
  if (values.description.trim().length < 15) errors.description = 'Please describe the food in at least 15 characters.'
  if (!values.category) errors.category = 'Choose a category.'

  const qty = Number(values.quantity)
  if (!values.quantity || !Number.isInteger(qty) || qty < 1) errors.quantity = 'Enter a whole number of 1 or more.'

  if (values.imageUrl.trim() && !/^https?:\/\/.+/i.test(values.imageUrl.trim())) {
    errors.imageUrl = 'Image URL must start with http:// or https://'
  }
  if (values.location.trim().length < 8) errors.location = 'Enter the full pickup address.'
  if (!values.area) errors.area = 'Choose the area.'

  if (!values.availableUntil) {
    errors.availableUntil = 'Choose until when the food is available.'
  } else if (new Date(values.availableUntil).getTime() <= Date.now()) {
    errors.availableUntil = 'This time has already passed.'
  }

  if (!values.condition) errors.condition = 'Choose the food condition.'
  if (values.contactName.trim().length < 2) errors.contactName = 'Enter the contact name.'
  if (!/^[+]?[\d\s-]{10,15}$/.test(values.contactPhone.trim())) errors.contactPhone = 'Enter a valid phone number (10-15 digits).'
  if (!/^\S+@\S+\.\S+$/.test(values.contactEmail.trim())) errors.contactEmail = 'Enter a valid email address.'

  return errors
}

// embedded = true when the form is shown inside the Donor home page (no big header)
function DonateFood({ embedded = false }: { embedded?: boolean }) {
  const { id } = useParams() // present only when editing: /donate/:id
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getDonationById, addDonation, updateDonation, isLoading } = useFood()
  const { showToast } = useToast()

  const editing = id ? getDonationById(id) : undefined
  const isEditMode = Boolean(id)

  const emptyForm: DonationFormValues = {
    name: '',
    description: '',
    category: '',
    quantity: '',
    unit: 'servings',
    imageUrl: '',
    location: '',
    area: '',
    availableUntil: toLocalInputValue(hoursFromNow(6)),
    condition: '',
    contactName: user?.name ?? '',
    contactPhone: user?.phone ?? '',
    contactEmail: user?.email ?? '',
  }

  const [values, setValues] = useState<DonationFormValues>(emptyForm)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  // When editing, fill the form with the existing donation once it is loaded
  useEffect(() => {
    if (editing) {
      setValues({
        name: editing.name,
        description: editing.description,
        category: editing.category,
        quantity: String(editing.quantity),
        unit: editing.unit,
        imageUrl: editing.imageUrl,
        location: editing.location,
        area: editing.area,
        availableUntil: toLocalInputValue(editing.availableUntil),
        condition: editing.condition,
        contactName: editing.donorName,
        contactPhone: editing.donorPhone,
        contactEmail: editing.donorEmail,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing?.id])

  // One handler for all inputs: uses the input's "name" to know which field to update
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
    // remove the error for this field as soon as the user edits it
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!user) return

    const foundErrors = validate(values)
    setErrors(foundErrors)
    if (Object.keys(foundErrors).length > 0) {
      showToast('Please fix the highlighted fields.', 'error')
      return
    }

    setSubmitting(true)
    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      category: values.category as FoodCategory,
      quantity: Number(values.quantity),
      unit: values.unit,
      imageUrl: values.imageUrl.trim(),
      location: values.location.trim(),
      area: values.area,
      availableUntil: new Date(values.availableUntil).toISOString(),
      condition: values.condition as FoodCondition,
      donorName: values.contactName.trim(),
      donorPhone: values.contactPhone.trim(),
      donorEmail: values.contactEmail.trim(),
    }

    if (isEditMode && editing) {
      updateDonation(editing.id, payload)
      showToast('Donation updated successfully.', 'success')
      navigate('/history')
    } else {
      addDonation({ ...payload, donorId: user.id })
      showToast('Thank you! Your donation is now live.', 'success')
      navigate('/history')
    }
  }

  // Edit mode safety checks
  if (isEditMode && !isLoading && !editing) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={SearchX}
          title="Donation not found"
          message="This donation may have been deleted."
          action={<Link to="/dashboard" className="btn-primary">Back to Dashboard</Link>}
        />
      </div>
    )
  }
  if (editing && editing.donorId !== user?.id) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={SearchX}
          title="You cannot edit this donation"
          message="Only the donor who created a listing can change it."
          action={<Link to="/dashboard" className="btn-primary">Back to Dashboard</Link>}
        />
      </div>
    )
  }

  // Small helper so each field doesn't repeat the error markup
  const fieldError = (field: keyof DonationFormValues) =>
    errors[field] ? <p className="mt-1.5 text-sm text-brick">{errors[field]}</p> : null
  const inputClass = (field: keyof DonationFormValues) =>
    `input ${errors[field] ? '!border-brick !ring-2 !ring-brick/20' : ''}`

  return (
    <>
      {!embedded && (
      <section className="bg-gradient-to-br from-mahogany to-cherry py-14 text-white">
        <div className="container-page">
          <h1 className="text-4xl font-bold sm:text-5xl">{isEditMode ? 'Edit Donation' : 'Donate Food'}</h1>
          <p className="mt-3 max-w-2xl text-white/75">
            Share details about the food you want to give away. The clearer the listing, the faster it finds a home.
          </p>
        </div>
      </section>
      )}

      <div className={embedded ? '' : 'container-page grid gap-8 py-10 lg:grid-cols-[1fr_340px]'}>
        <form onSubmit={handleSubmit} noValidate className="card space-y-8 p-6 sm:p-8">
          {/* Food details */}
          <fieldset className="space-y-5">
            <legend className="mb-1 font-display text-xl font-bold">Food details</legend>

            <div>
              <label htmlFor="name" className="label">Food name *</label>
              <input id="name" name="name" value={values.name} onChange={handleChange} placeholder="e.g. Vegetable Pulao" className={inputClass('name')} />
              {fieldError('name')}
            </div>

            <div>
              <label htmlFor="description" className="label">Description *</label>
              <textarea id="description" name="description" rows={4} value={values.description} onChange={handleChange} placeholder="What is it, how was it prepared, and anything the receiver should know?" className={`${inputClass('description')} resize-none`} />
              {fieldError('description')}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className="label">Category *</label>
                <select id="category" name="category" value={values.category} onChange={handleChange} className={inputClass('category')}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {fieldError('category')}
              </div>
              <div>
                <label htmlFor="condition" className="label">Food condition *</label>
                <select id="condition" name="condition" value={values.condition} onChange={handleChange} className={inputClass('condition')}>
                  <option value="">Select condition</option>
                  {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {fieldError('condition')}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="quantity" className="label">Quantity *</label>
                <input id="quantity" name="quantity" type="number" min={1} value={values.quantity} onChange={handleChange} placeholder="e.g. 25" className={inputClass('quantity')} />
                {fieldError('quantity')}
              </div>
              <div>
                <label htmlFor="unit" className="label">Unit</label>
                <select id="unit" name="unit" value={values.unit} onChange={handleChange} className="input">
                  {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="imageUrl" className="label">Food image URL (optional)</label>
              <input id="imageUrl" name="imageUrl" value={values.imageUrl} onChange={handleChange} placeholder="https://..." className={inputClass('imageUrl')} />
              {fieldError('imageUrl')}
            </div>
          </fieldset>

          {/* Pickup */}
          <fieldset className="space-y-5">
            <legend className="mb-1 font-display text-xl font-bold">Pickup details</legend>

            <div>
              <label htmlFor="location" className="label">Pickup address *</label>
              <input id="location" name="location" value={values.location} onChange={handleChange} placeholder="Street, landmark, area, Bengaluru" className={inputClass('location')} />
              {fieldError('location')}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="area" className="label">Area *</label>
                <select id="area" name="area" value={values.area} onChange={handleChange} className={inputClass('area')}>
                  <option value="">Select area</option>
                  {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                {fieldError('area')}
              </div>
              <div>
                <label htmlFor="availableUntil" className="label">Available until *</label>
                <input id="availableUntil" name="availableUntil" type="datetime-local" value={values.availableUntil} onChange={handleChange} className={inputClass('availableUntil')} />
                {fieldError('availableUntil')}
              </div>
            </div>
          </fieldset>

          {/* Contact */}
          <fieldset className="space-y-5">
            <legend className="mb-1 font-display text-xl font-bold">Contact information</legend>
            <div>
              <label htmlFor="contactName" className="label">Contact name *</label>
              <input id="contactName" name="contactName" value={values.contactName} onChange={handleChange} className={inputClass('contactName')} />
              {fieldError('contactName')}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contactPhone" className="label">Phone *</label>
                <input id="contactPhone" name="contactPhone" value={values.contactPhone} onChange={handleChange} placeholder="+91 98765 43210" className={inputClass('contactPhone')} />
                {fieldError('contactPhone')}
              </div>
              <div>
                <label htmlFor="contactEmail" className="label">Email *</label>
                <input id="contactEmail" name="contactEmail" type="email" value={values.contactEmail} onChange={handleChange} className={inputClass('contactEmail')} />
                {fieldError('contactEmail')}
              </div>
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-3 border-t border-line pt-6">
            <button type="submit" disabled={submitting} className="btn-primary !px-8">
              {isEditMode ? 'Save Changes' : 'Publish Donation'}
            </button>
            <Link to={isEditMode ? '/history' : '/donor'} className="btn-secondary">Cancel</Link>
          </div>
        </form>

        {/* Live preview */}
        {!embedded && (
        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="card overflow-hidden">
            <FoodImage src={values.imageUrl} alt="Preview of your food" className="aspect-[4/3] w-full object-cover" />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brick">Live preview</p>
              <h3 className="mt-1 text-xl font-bold">{values.name || 'Your food name'}</h3>
              <p className="mt-1 text-sm text-muted">
                {values.quantity || '0'} {values.unit} · {values.area || 'Area'}
              </p>
            </div>
          </div>
          <div className="card p-5 text-sm text-muted">
            <p className="mb-2 font-semibold text-ink">Safe sharing tips</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Share only food that is safe to eat.</li>
              <li>Pack food in clean, covered containers.</li>
              <li>Be honest about when it was prepared.</li>
            </ul>
          </div>
        </aside>
        )}
      </div>
    </>
  )
}

export default DonateFood
