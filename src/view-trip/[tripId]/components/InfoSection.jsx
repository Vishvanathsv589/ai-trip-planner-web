import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { IoIosSend } from "react-icons/io";
import { GetPlaceDetails, PHOTO_REF_URL } from '@/service/GlobalApi';

function InfoSection({ trip }) {

    const [photoUrl,setPhotoUrl]=useState();
    useEffect(()=>{
        trip&&GetPlacePhoto();
    },[trip])

    const GetPlacePhoto=async()=>{
        try {
            const data = { textQuery: trip?.userSelection?.location?.label };
            const resp = await GetPlaceDetails(data);
            const photoName = resp?.data?.places?.[0]?.photos?.[0]?.name;
            if (photoName) setPhotoUrl(PHOTO_REF_URL.replace('{NAME}', photoName));
        } catch (error) {
            console.error('Error fetching destination photo:', error.response?.data || error.message);
        }
    }
    return (
        <div>
            <img
                src={photoUrl || "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1400&h=600&fit=crop"} className="h-[340px] w-full object-cover rounded-xl" alt="Trip destination" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1400&h=600&fit=crop"; }} />

            <div className="flex justify-between items-center">
                <div className="my-5 flex flex-col gap-2">
                    <h2 className="font-bold text-2xl">
                        {trip?.userSelection?.location?.label || 'No Location'}
                    </h2>
                    <div className="flex gap-5">
                        <h2 className="p-1 px-3 bg-gray-200 rounded-full text-gray-500 text—xs md:text-md">
                            🗓️ {trip?.userSelection?.noOfDays || 'N/A'} Day
                        </h2>
                        <h2 className="p-1 px-3 bg-gray-200 rounded-full text-gray-500 text—xs md:text-md">
                            💵 {trip?.userSelection?.budget || 'N/A'} Budget
                        </h2>
                        <h2 className="p-1 px-3 bg-gray-200 rounded-full text-gray-500 text—xs md:text-md">
                            🥂 No. Of Traveler: {trip?.userSelection?.traveler || 'N/A'}
                        </h2>
                    </div>
                </div>
                <Button className="ml-4" aria-label="Send">
                    <IoIosSend />
                </Button>
            </div>
        </div>
    );
}

export default InfoSection;
