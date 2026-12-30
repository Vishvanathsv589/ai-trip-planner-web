import { Button } from '@/components/ui/button';
import { AI_PROMPT, SelectBudgetOptions, SelectTravelList } from '@/constants/options';
import { Input } from '@/components/ui/input';
import React, { useState } from 'react'
import { toast } from 'sonner';
import { chatSession } from '@/service/AiModel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FcGoogle } from "react-icons/fc";
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';
import { db } from '@/service/firebaseConfig';
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { setDoc, doc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

function CreateTrip() {
  const [formData, setFormData] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log(error)
  })

  const OnGenerateTrip = async () => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      setOpenDialog(true);
      return;
    }

    const destination = formData?.location?.label?.trim();
    const days = Number(formData?.noOfDays);

    if (!destination || !Number.isInteger(days) || days < 1 || days > 30 || !formData?.budget || !formData?.traveler) {
      toast.error("Please enter a destination, choose 1–30 days, a budget and your travel group.");
      return;
    }

    setLoading(true);
    try {
      const FINAL_PROMPT = AI_PROMPT
        .replaceAll("{location}", destination)
        .replaceAll("{totalDays}", String(days))
        .replaceAll("{traveler}", formData.traveler)
        .replaceAll("{budget}", formData.budget);

      const result = await chatSession.sendMessage(FINAL_PROMPT);
      const rawText = result?.response?.text?.();
      if (!rawText) throw new Error("The AI returned an empty response.");

      const cleanedText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      const tripData = JSON.parse(cleanedText);
      await SaveAiTrip(tripData);
    } catch (error) {
      console.error("Trip generation failed:", error);
      toast.error(error?.message?.includes("API_KEY") || error?.message?.includes("API key")
        ? "Gemini API key is missing or invalid. Check VITE_GOOGLE_GEMINI_API_KEY."
        : "Couldn't generate your trip. Check the Gemini API key/model access and try again.");
    } finally {
      setLoading(false);
    }
  }

  const SaveAiTrip = async (tripData) => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.email) throw new Error("Please sign in again before saving your trip.");

    const docID = Date.now().toString();
    await setDoc(doc(db, "AITrips", docID), {
      userSelection: formData,
      tripData,
      userEmail: user.email,
      id: docID
    });
    navigate("/view-trip/" + docID);
  }

  const GetUserProfile = (tokenInfo) => {
    axios.get(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`, {
      headers: {
        Authorization: `Bearer ${tokenInfo?.access_token}`,
        Accept: 'Application/json'
      }
    }).then((resp) => {
      console.log(resp);
      localStorage.setItem('user', JSON.stringify(resp.data))
      setOpenDialog(false);
      OnGenerateTrip();
    })
  }

  return (
    <div className='sm:px-10 md:px32 lg:px-56 xl:px-72 px-5 mt-10 relative'>
      {/* Blur Effect Box */}
      <div className='bg-white/20 backdrop-blur-lg rounded-2xl p-10'>
        <h2 className='font-bold text-3xl'>Tell us your travel preferences 🏕️🌴</h2>
        <p className='mt-3 text-gray-800 text-xl'>
          Just provide some basic information, and our trip planner will generate a customized itinerary based on your preferences.
        </p>
  
        <div className='mt-20 flex flex-col gap-10'>
          {/* Destination Input */}
          <div>
            <h2 className='text-xl my-3 font-bold'>What is destination of choice?</h2>
            <Input
              placeholder="Enter a city, region or country (e.g. Ooty, Tamil Nadu)"
              type="text"
              value={formData?.location?.label || ""}
              onChange={(e) => handleInputChange("location", { label: e.target.value })}
              autoComplete="off"
            />
            <p className="mt-2 text-sm text-gray-600">
              Enter the destination manually. This avoids blocking trip creation when Google Places autocomplete is unavailable.
            </p>
          </div>
  
          {/* Number of Days Input */}
          <div>
            <h2 className='text-xl my-3 font-bold'>How many days are you planning your trip?</h2>
            <Input
              placeholder={'Ex.3'}
              type='number'
              onChange={(e) => handleInputChange('noOfDays', e.target.value)}
            />
          </div>
        </div>
  
        {/* Budget Section */}
        <div className='my-10'>
          <h2 className='text-xl my-3 font-bold'>What is Your Budget?</h2>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            {SelectBudgetOptions.map((item, index) => (
              <div
                key={index}
                onClick={() => handleInputChange('budget', item.title)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg transition duration-300
                  bg-black/50 backdrop-blur-md text-white hover:bg-black/70
                  ${formData?.budget === item.title && 'shadow-lg border-black bg-black/70'}
                `}
              >
                <h2 className='text-4xl mb-2'>{item.icon}</h2>
                <h2 className='text-lg font-bold mb-1'>{item.title}</h2>
                <h2 className='text-sm text-gray-300'>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>
  
        {/* Traveler Section */}
        <div className='my-10'>
          <h2 className='text-xl my-3 font-bold'>Who do you plan on traveling with on your next adventure?</h2>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            {SelectTravelList.map((item, index) => (
              <div
                key={index}
                onClick={() => handleInputChange('traveler', item.people)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg transition duration-300
                  bg-black/50 backdrop-blur-md text-white hover:bg-black/70
                  ${formData?.traveler === item.people && 'shadow-lg border-black bg-black/70'}
                `}
              >
                <h2 className='text-4xl mb-2'>{item.icon}</h2>
                <h2 className='text-lg font-bold mb-1'>{item.title}</h2>
                <h2 className='text-sm text-gray-300'>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>
  
        {/* Generate Trip Button */}
        <div className='my-10 justify-end flex w-full'>
          <Button disabled={loading} onClick={OnGenerateTrip}>
            {loading ? (
              <AiOutlineLoading3Quarters className='h-7 w-7 animate-spin' />
            ) : (
              'Generate Trip'
            )}
          </Button>
        </div>
      </div>
  
      {/* Google Sign-In Dialog */}
      <Dialog open={openDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogDescription>
              <img src='Logo.svg' alt='logo' style={{ width: '250px', height: 'auto' }} />
              <h2 className='font-bold text-lg mt-7'>Sign in with Google </h2>
              <p>Sign in with Google Authentication securely</p>
  
              <Button onClick={login} className='w-full mt-5 flex gap-4 items-center'>
                <FcGoogle className='h-7 w-7' />
                Sign in with Google
              </Button>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
  
}

export default CreateTrip
