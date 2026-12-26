import { Link } from 'react-router-dom'
import { ArrowRight, Eye, Globe2, Leaf, Lightbulb, Target, Trash2, Users } from 'lucide-react'
import StatCard from '../components/StatCard'
import FoodImage from '../components/FoodImage'

const problemFacts = [
  { icon: Trash2, label: 'Food wasted globally', value: '~1/3', hint: 'of all food produced' },
  { icon: Users, label: 'People facing hunger', value: '700M+', hint: 'worldwide' },
  { icon: Leaf, label: 'Share of emissions', value: '8-10%', hint: 'from food loss and waste' },
  { icon: Globe2, label: 'Food lost in India', value: 'Millions', hint: 'of tonnes every year' },
]

const solutions = [
  { title: 'Connect', text: 'We link donors with surplus food to receivers nearby, in real time.' },
  { title: 'Simplify', text: 'Listing, requesting and pickup take a few taps instead of many phone calls.' },
  { title: 'Track', text: 'Dashboards show every listing and request, so everyone knows what happens next.' },
]

function About() {
  return (
    <>
      {/* Header */}
      <section className="bg-gradient-to-br from-mahogany via-mahogany-2 to-cherry py-20 text-white">
        <div className="container-page max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#f4b6b9]">About FoodRescue</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
            We believe no good meal should go to waste.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/75">
            FoodRescue is a community platform that moves surplus food from where it is not needed to
            where it is.
          </p>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="container-page grid gap-6 py-20 md:grid-cols-2">
        <div className="card p-8">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cherry to-brick text-white">
            <Target size={26} />
          </span>
          <h2 className="mt-5 text-2xl font-bold">Our mission</h2>
          <p className="mt-3 leading-relaxed text-muted">
            To make sharing surplus food as easy as sending a message, so that every extra meal finds a
            person who needs it.
          </p>
        </div>
        <div className="card p-8">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cherry to-brick text-white">
            <Eye size={26} />
          </span>
          <h2 className="mt-5 text-2xl font-bold">Our vision</h2>
          <p className="mt-3 leading-relaxed text-muted">
            A city where no one sleeps hungry and no edible food ends up in a landfill, and a model that
            other cities can follow.
          </p>
        </div>
      </section>

      {/* Problem */}
      <section className="bg-white py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-brick">The problem</p>
            <h2 className="section-title mt-2">Food is wasted while people go hungry</h2>
            <p className="mt-4 text-muted">
              Weddings, restaurants, canteens and shops often make more food than they can use. Without an
              easy way to share it, good food gets thrown away while many people struggle to find a meal.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {problemFacts.map((f) => (
              <StatCard key={f.label} {...f} />
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-muted">Figures are approximate and based on commonly cited UN estimates.</p>
        </div>
      </section>

      {/* Solution */}
      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl shadow-lift">
          <FoodImage
            src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80"
            alt="Volunteers sharing food with the community"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brick">Our solution</p>
          <h2 className="section-title mt-2">A simple bridge between surplus and need</h2>
          <div className="mt-8 space-y-5">
            {solutions.map((s) => (
              <div key={s.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brick/10 text-brick">
                  <Lightbulb size={20} />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact */}
      <section className="bg-white py-20">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-cream p-8">
            <h2 className="text-2xl font-bold">Social impact</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
              <li>Free, nutritious meals for children, elders and families in need.</li>
              <li>Stronger links between donors, NGOs and neighbours.</li>
              <li>A culture of sharing and kindness in the city.</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-cream p-8">
            <h2 className="text-2xl font-bold">Environmental impact</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
              <li>Less food waste sent to landfills.</li>
              <li>Lower methane emissions from rotting food.</li>
              <li>Better use of water, land and energy already spent on food.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SDGs */}
      <section className="container-page py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brick">Sustainable Development Goals</p>
          <h2 className="section-title mt-2">Aligned with global goals</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-wine font-display text-2xl font-bold text-white">2</span>
            <h3 className="mt-5 text-2xl font-bold">SDG 2: Zero Hunger</h3>
            <p className="mt-3 leading-relaxed text-muted">
              This goal aims to end hunger, achieve food security and improve nutrition. FoodRescue puts
              extra food on the plates of people who need it today.
            </p>
          </div>
          <div className="card p-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-wine font-display text-2xl font-bold text-white">12</span>
            <h3 className="mt-5 text-2xl font-bold">SDG 12: Responsible Consumption and Production</h3>
            <p className="mt-3 leading-relaxed text-muted">
              This goal includes halving food waste and reducing food losses. By sharing instead of
              discarding, every listing helps move towards that target.
            </p>
          </div>
        </div>

        <div className="mt-14 text-center">
          <Link to="/explore" className="btn-primary !px-8">
            See food available now <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}

export default About
