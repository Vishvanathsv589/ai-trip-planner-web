import { GetPlaceDetails, PHOTO_REF_URL } from '@/service/GlobalApi';
import React, { useEffect, useState } from 'react';

function HotelCardItem({ hotel }) {
  const [photoUrl, setPhotoUrl] = useState();

  useEffect(() => {
    hotel && GetPlacePhoto();
  }, [hotel]);

  const GetPlacePhoto = async () => {
    try {
      const data = { textQuery: hotel?.hotelName };
      const resp = await GetPlaceDetails(data);
      const photoName = resp?.data?.places?.[0]?.photos?.[0]?.name;
      if (photoName) setPhotoUrl(PHOTO_REF_URL.replace('{NAME}', photoName));
    } catch (error) {
      console.error('Error fetching hotel photo:', error.response?.data || error.message);
    }
  };

  return (
    <div
      className="hover:scale-105 transition-all bg-black/50 backdrop-blur-md rounded-xl overflow-hidden shadow-lg hover:bg-black/70 cursor-pointer"
      onClick={() =>
        window.open(
          `https://www.google.com/maps/search/?api=1&query=` +
            encodeURIComponent(hotel.hotelName + ', ' + hotel.hotelAddress),
          '_blank'
        )
      }
    >
      <img
        src={photoUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&h=500&fit=crop'}
        alt={hotel.hotelName || 'Hotel'}
        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&h=500&fit=crop'; }}
        className="rounded-lg w-full h-48 object-cover"
      />
      <div className="p-2">
        <h2 className="font-bold text-lg text-white">{hotel?.hotelName}</h2>
        <h2 className="text-xs text-gray-300">📍 {hotel?.hotelAddress}</h2>
        <h2 className="text-sm text-gray-300">💵 {hotel?.price}</h2>
        <h2 className="text-sm text-gray-300">⭐ {hotel?.rating}</h2>
        <h2 className="text-xs text-gray-300">
          Amenities: {hotel?.amenities?.join(', ') || 'N/A'}
        </h2>
      </div>
    </div>
  );
}

export default HotelCardItem;
