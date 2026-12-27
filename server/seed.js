require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Theater = require('./models/Theater');
const Showtime = require('./models/Showtime');
const Booking = require('./models/Booking');

const formatDateOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const moviesData = [
  {
    title: 'Solaris Horizon',
    description:
      'When a deep-space beacon begins transmitting from an uncharted exoplanet, a crew of engineers and astrophysicists embarks on a high-stakes mission that challenges the boundaries of time and human survival.',
    genre: ['Sci-Fi', 'Adventure', 'Thriller'],
    language: 'English',
    duration: 148,
    rating: 8.8,
    certificate: 'PG-13',
    releaseDate: new Date('2026-11-14'),
    posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80',
    cast: ['Elena Vance', 'Marcus Thorne', 'Kenji Sato', 'Priya Nair'],
    director: 'Claire Novak',
    status: 'now_showing',
  },
  {
    title: 'Midnight Express to Kyoto',
    description:
      'Two strangers board the last sleeper train across winter Japan carrying letters meant for people they have never met. Over one unforgettable night, hidden secrets intertwine their destinies.',
    genre: ['Drama', 'Romance'],
    language: 'English',
    duration: 124,
    rating: 8.2,
    certificate: 'PG',
    releaseDate: new Date('2026-11-28'),
    posterUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=80',
    cast: ['Hana Takahashi', 'David Mercer', 'Renji Mori'],
    director: 'Haruto Sato',
    status: 'now_showing',
  },
  {
    title: 'Neon Protocol',
    description:
      'In a rain-drenched metropolis governed by algorithmic justice, a retired cyber-investigator uncovers a forged memory syndicate that threatens to rewrite the citys history before dawn.',
    genre: ['Action', 'Sci-Fi', 'Crime'],
    language: 'English',
    duration: 136,
    rating: 8.5,
    certificate: 'R',
    releaseDate: new Date('2026-12-05'),
    posterUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1400&q=80',
    cast: ['Jaden Brooks', 'Sofia Reyes', 'Viktor Kael'],
    director: 'Andre Laurent',
    status: 'now_showing',
  },
  {
    title: 'The Grand Symphony',
    description:
      'An ambitious young conductor fights to save a historic concert hall by uniting an eccentric orchestra for a one-night performance broadcast across the globe.',
    genre: ['Drama', 'Comedy'],
    language: 'English',
    duration: 118,
    rating: 7.9,
    certificate: 'PG',
    releaseDate: new Date('2026-12-10'),
    posterUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80',
    cast: ['Maya Patel', 'Julian Hayes', 'Clara Rossi'],
    director: 'Lucas Meyer',
    status: 'now_showing',
  },
  {
    title: 'Crimson Peak Expedition',
    description:
      'A team of alpinists attempting a first winter ascent in the Himalayas discovers an abandoned weather station holding decades-old expedition logs and a deadly storm closing in.',
    genre: ['Adventure', 'Thriller'],
    language: 'English',
    duration: 132,
    rating: 8.1,
    certificate: 'PG-13',
    releaseDate: new Date('2026-12-18'),
    posterUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80',
    cast: ['Liam OConnor', 'Aisha Khan', 'Noah Lindqvist'],
    director: 'Samira Haddad',
    status: 'now_showing',
  },
  {
    title: 'Echoes of Atlantis',
    description:
      'Deep-sea archaeologists detect a geometric structure beneath the Atlantic trench, triggering a race between scientists and treasure hunters to unlock an ancient underwater vault.',
    genre: ['Action', 'Adventure', 'Sci-Fi'],
    language: 'English',
    duration: 141,
    rating: 8.4,
    certificate: 'PG-13',
    releaseDate: new Date('2027-01-22'),
    posterUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',
    cast: ['Amara Cole', 'Mateo Silva', 'Grace Lin'],
    director: 'Daniel Park',
    status: 'coming_soon',
  },
  {
    title: 'Velvet Shadows',
    description:
      'In 1950s Lisbon, a jazz pianist becomes the prime witness to a stolen masterpiece and must navigate a labyrinth of spies, diplomats, and double-crosses.',
    genre: ['Crime', 'Thriller', 'Drama'],
    language: 'English',
    duration: 127,
    rating: 8.0,
    certificate: 'PG-13',
    releaseDate: new Date('2027-02-12'),
    posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1400&q=80',
    cast: ['Rafael Costa', 'Isabelle Martin', 'Owen Grant'],
    director: 'Beatriz Almeida',
    status: 'coming_soon',
  },
];

const theatersData = [
  { name: 'IMovies Grand IMAX', location: '420 Cinema Boulevard', city: 'Downtown', rows: 8, seatsPerRow: 10 },
  { name: 'Starlight Multiplex', location: '88 Riverwalk Plaza', city: 'Midtown', rows: 8, seatsPerRow: 10 },
  { name: 'Lumiere Luxe Screens', location: '15 Harbor Square', city: 'Westside', rows: 8, seatsPerRow: 10 },
];

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    Booking.deleteMany({}),
    Showtime.deleteMany({}),
    Movie.deleteMany({}),
    Theater.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Creating demo users...');
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@imovies.com',
    password: 'password123',
    role: 'admin',
  });
  const demoUser = await User.create({
    name: 'Alex Morgan',
    email: 'alex@imovies.com',
    password: 'password123',
    role: 'user',
  });

  console.log('Inserting movies & theaters...');
  const movies = await Movie.insertMany(moviesData);
  const theaters = await Theater.insertMany(theatersData);

  console.log('Generating showtimes for next 4 days...');
  const nowShowing = movies.filter((m) => m.status === 'now_showing');
  const times = ['10:30 AM', '01:45 PM', '05:15 PM', '08:30 PM'];
  const showtimesToInsert = [];

  for (let day = 0; day < 4; day += 1) {
    const date = formatDateOffset(day);
    nowShowing.forEach((movie, mIdx) => {
      theaters.forEach((theater, tIdx) => {
        const chosenTimes = [times[(mIdx + tIdx) % 2], times[2 + ((mIdx + tIdx) % 2)]];
        chosenTimes.forEach((time, sIdx) => {
          const sampleBooked =
            day === 0 && sIdx === 1
              ? ['D4', 'D5', 'E4', 'E5', 'E6', 'G3', 'G4']
              : ['C5', 'C6', 'F2', 'F3'];
          showtimesToInsert.push({
            movie: movie._id,
            theater: theater._id,
            screen: `Screen ${(mIdx % 3) + 1}`,
            date,
            time,
            price: { regular: 12, premium: 16, vip: 22 },
            bookedSeats: sampleBooked,
            totalSeats: theater.rows * theater.seatsPerRow,
          });
        });
      });
    });
  }

  const createdShowtimes = await Showtime.insertMany(showtimesToInsert);

  // Create one sample confirmed booking for the demo user
  if (createdShowtimes.length > 0) {
    const first = createdShowtimes[0];
    await Booking.create({
      user: demoUser._id,
      showtime: first._id,
      movie: first.movie,
      theater: first.theater,
      seats: ['D4', 'D5'],
      totalPrice: 32,
      bookingCode: 'IMV-DEMO01',
      status: 'confirmed',
    });
  }

  console.log(`Seed complete!`);
  console.log(`  Admin login: admin@imovies.com / password123`);
  console.log(`  User login:  alex@imovies.com / password123`);
  console.log(`  Movies: ${movies.length}, Theaters: ${theaters.length}, Showtimes: ${createdShowtimes.length}`);

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
