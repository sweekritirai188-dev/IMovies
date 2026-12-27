import React from 'react';

export const getSeatTier = (rowLetter) => {
  if (rowLetter === 'G' || rowLetter === 'H') return 'vip';
  if (rowLetter === 'D' || rowLetter === 'E' || rowLetter === 'F') return 'premium';
  return 'regular';
};

const SeatSelector = ({
  rows = 8,
  seatsPerRow = 10,
  bookedSeats = [],
  selectedSeats = [],
  price = { regular: 12, premium: 16, vip: 22 },
  onToggleSeat,
}) => {
  const rowLetters = Array.from({ length: rows }, (_, i) => String.fromCharCode(65 + i));
  const aisleAfter = Math.floor(seatsPerRow / 2);

  return (
    <div>
      <div className="text-center mb-4">
        <div className="cinema-screen"></div>
        <span className="text-uppercase small text-secondary fw-semibold letter-spacing-1">
          Screen This Way
        </span>
      </div>

      <div className="seat-grid mb-4">
        {rowLetters.map((letter) => {
          const tier = getSeatTier(letter);
          return (
            <div className="seat-row" key={letter}>
              <span className="seat-row-label">{letter}</span>
              {Array.from({ length: seatsPerRow }, (_, idx) => {
                const seatNumber = idx + 1;
                const seatId = `${letter}${seatNumber}`;
                const isBooked = bookedSeats.includes(seatId);
                const isSelected = selectedSeats.includes(seatId);
                return (
                  <React.Fragment key={seatId}>
                    <button
                      type="button"
                      disabled={isBooked}
                      onClick={() => onToggleSeat(seatId)}
                      title={`${seatId} (${tier.toUpperCase()} - $${price[tier]})`}
                      className={`seat-btn tier-${tier} ${isSelected ? 'selected' : ''} ${
                        isBooked ? 'booked' : ''
                      }`}
                    >
                      {seatNumber}
                    </button>
                    {seatNumber === aisleAfter && <div className="seat-aisle" />}
                  </React.Fragment>
                );
              })}
              <span className="seat-row-label">{letter}</span>
            </div>
          );
        })}
      </div>

      <div className="d-flex flex-wrap justify-content-center gap-4 pt-2 border-top border-secondary-subtle small text-secondary">
        <div className="d-flex align-items-center gap-2">
          <span className="seat-legend-box" style={{ background: '#1f2937' }}></span>
          Regular (${price.regular})
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            className="seat-legend-box"
            style={{ background: '#172a3a', borderColor: 'rgba(56,189,248,0.6)' }}
          ></span>
          Premium (${price.premium})
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            className="seat-legend-box"
            style={{ background: '#302814', borderColor: 'rgba(245,197,24,0.7)' }}
          ></span>
          VIP (${price.vip})
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="seat-legend-box" style={{ background: '#e50914', borderColor: '#e50914' }}></span>
          Selected
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="seat-legend-box" style={{ background: '#374151', opacity: 0.6 }}></span>
          Booked
        </div>
      </div>
    </div>
  );
};

export default SeatSelector;
