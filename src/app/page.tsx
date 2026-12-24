import Link from 'next/link';
import FareSplit from '@/components/FareSplit';
import TripSearch from '@/components/TripSearch';
import UpcomingCabs from '@/components/UpcomingCabs';

const steps = [
  ['Find a cab, or start one', 'Search your route and time. If nobody is going yet, start a group and others will find you.'],
  ['Take a seat', 'Your phone number stays private until you join. After that, everyone in the cab can reach each other.'],
  ['Ride and settle up', 'The organiser books the Ola or Uber. Everyone else pays them their share directly.'],
];

export default function Home() {
  return (
    <>
      <section className="on-taxi bg-taxi">
        <div className="mx-auto grid max-w-5xl gap-x-16 gap-y-12 px-4 py-10 sm:px-6 md:grid-cols-2 md:py-16">
          <div>
            <h1 className="mb-4 !text-[clamp(3rem,9vw,4.75rem)] !leading-[0.92]">Going the same way? Share the cab.</h1>
            <p className="mb-8 max-w-md text-xl">Find people making your trip, fill one cab and split the fare.</p>
            <TripSearch stacked />
          </div>
          <div className="self-center">
            <FareSplit />
          </div>
        </div>
      </section>

      <div className="page grid gap-14">
        <UpcomingCabs />
        <section>
          <h2 className="mb-6">How a shared cab works</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <h3 className="mb-2">{i + 1}. {title}</h3>
                <p className="text-soft">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            Women can start groups that only women can join. <Link className="link" href="/groups/create">Start a group</Link>
          </p>
        </section>
      </div>
    </>
  );
}
