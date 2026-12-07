import hotelImage from '../assets/Hotel_Continental.jpg'

function HomeView() {
  return (
    <section className="space-y-4 text-center">
      <h1 className="text-4xl font-bold">Welcome to VAMK 🐕</h1>
      <p className="text-xl font-semibold">Find your perfect room and manage your upcoming stays.</p>
      <h2 className="text-xl font-semibold">Your next holiday begins here</h2>
      <img
        src={hotelImage}
        alt="Hotel Continental"
        className="mx-auto h-full w-full max-w-5xl object-cover"
        style={{ maskImage: 'linear-gradient(to bottom, transparent, black 75%)' }}
      />
    </section>
  )
}

export default HomeView