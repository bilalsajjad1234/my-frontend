import React, { useState } from 'react';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { getAuth } from 'firebase/auth';
import { v4 as uuidv4 } from "uuid";
import { addDoc, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, requestFcmToken } from '../firebase';
import { Car, Gauge, CalendarClock, Fuel, IndianRupee, ImagePlus, Info, AlignLeft, Send } from 'lucide-react';


const CreateListing = () => {
  const [loading, setLoading] = useState(false);
  const [imagesPreview, setImagesPreview] = useState([]);

  const [formData, setForm] = useState({
    carName: '',
    condition: 'used',
    manufacture: '0',
    mileage: '0',
    fuel: '',
    transmission: 'auto',
    price: '',
    description: '',
    images: [],
    startTime: '',
    endTime: ''
  });

  const auth = getAuth();
  const { carName, condition, manufacture, mileage, fuel, transmission, price, images, description, startTime, endTime } = formData;

  function onChange(e) {
    if (e.target.files) {
      setForm((prev) => ({
        ...prev,
        images: e.target.files
      }));

      const files = Array.from(e.target.files);
      const previewUrls = files.map((file) => URL.createObjectURL(file));
      setImagesPreview(previewUrls);
    }

    if (!e.target.files) {
      setForm({
        ...formData,
        [e.target.id]: e.target.value
      });
    }
  }

  function isValidDate(dateStr) {
    const d = new Date(dateStr);
    return d instanceof Date && !isNaN(d);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);

    if (images.length > 6) {
      toast.error("You can only upload up to 6 images");
      setLoading(false);
      return;
    }

    async function storeImage(image) {
      return new Promise((resolve, reject) => {
        const storage = getStorage();
        const filename = `${auth.currentUser.uid}-${image.name}-${uuidv4()}`;
        const storageRef = ref(storage, filename);
        const uploadTask = uploadBytesResumable(storageRef, image);

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log('Upload is ' + progress + '% done');
          },
          (error) => {
            reject(error);
          },
          () => {
            getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
              resolve(downloadURL);
            });
          }
        );
      });
    }

    try {
      const token = await requestFcmToken();

      const imgUrls = await Promise.all([...images].map((image) => storeImage(image)));

      console.log("startTime:", startTime, "converted:", new Date(startTime));
      console.log("endTime:", endTime, "converted:", new Date(endTime));

      const formDataCopy = {
        ...formData,
        imgUrls,
        fcmToken: token,
        timeStamp: serverTimestamp(),
        userRef: auth.currentUser.uid,
        starting: isValidDate(startTime) ? Timestamp.fromDate(new Date(startTime)) : null,
        ending: isValidDate(endTime) ? Timestamp.fromDate(new Date(endTime)) : null,
      };

      delete formDataCopy.images;
      delete formDataCopy.startTime;
      delete formDataCopy.endTime;

      await addDoc(collection(db, "listings"), formDataCopy);
      toast.success("Listing Created");
      setLoading(false);
    } catch (error) {
      toast.error("Failed to create listing. Please try again.");
      console.error("Error during listing creation:", error);
      setLoading(false);
    }
  }



   

    return (
       <main className="bg-gray-50 min-h-screen py-10 px-4">
  <h1 className="text-3xl font-bold text-center text-blue-700 mb-8">Create Your Listing</h1>

  <form
    className="bg-white rounded-2xl shadow-2xl p-8 w-full md:w-2/3 lg:w-1/2 mx-auto space-y-8"
    onSubmit={onSubmit}
  >
    {/* Car Name */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <Car className="text-blue-600" size={20} />
        Car Name
      </label>
      <input
        id="carName"
        value={carName}
        onChange={onChange}
        placeholder="Enter Car Name"
        type="text"
        required
        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
      />
    </div>

    {/* Condition */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <Info className="text-blue-600" size={20} />
        Condition
      </label>
      <div className="flex gap-4">
        <button
          type="button"
          id="condition"
          onClick={onChange}
          value="new"
          className={`py-2 px-6 rounded-lg shadow-md w-full text-white transition ${condition === 'used' ? 'bg-gray-500' : 'bg-blue-600'}`}
        >
          New
        </button>
        <button
          type="button"
          id="condition"
          onClick={onChange}
          value="used"
          className={`py-2 px-6 rounded-lg shadow-md w-full text-white transition ${condition === 'new' ? 'bg-gray-500' : 'bg-blue-600'}`}
        >
          Used
        </button>
      </div>
    </div>

    {/* Transmission */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <Gauge className="text-blue-600" size={20} />
        Transmission
      </label>
      <div className="flex gap-4">
        <button
          type="button"
          id="transmission"
          onClick={onChange}
          value="auto"
          className={`py-2 px-6 rounded-lg shadow-md w-full text-white transition ${transmission === 'manual' ? 'bg-gray-500' : 'bg-blue-600'}`}
        >
          Auto
        </button>
        <button
          type="button"
          id="transmission"
          onClick={onChange}
          value="manual"
          className={`py-2 px-6 rounded-lg shadow-md w-full text-white transition ${transmission === 'auto' ? 'bg-gray-500' : 'bg-blue-600'}`}
        >
          Manual
        </button>
      </div>
    </div>

    {/* Manufacture & Mileage */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <Gauge className="text-blue-600" size={20} />
        Manufacture & Mileage
      </label>
      <div className="flex gap-4">
        <input
          id="manufacture"
          value={manufacture}
          onChange={onChange}
          placeholder="Year of Manufacture"
          type="number"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
        />
        <input
          id="mileage"
          value={mileage}
          onChange={onChange}
          placeholder="Mileage"
          type="number"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
        />
      </div>
    </div>

    {/* Start and End Time */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <CalendarClock className="text-blue-600" size={20} />
        Bidding Time
      </label>
      <div className="flex gap-4">
        <input
          type="datetime-local"
          id="startTime"
          value={startTime}
          onChange={onChange}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
        />
        <input
          type="datetime-local"
          id="endTime"
          value={endTime}
          onChange={onChange}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
        />
      </div>
    </div>

    {/* Fuel & Price */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <Fuel className="text-blue-600" size={20} />
        Fuel & Price
      </label>
      <div className="flex gap-4">
        <input
          id="fuel"
          value={fuel}
          onChange={onChange}
          placeholder="Fuel Type"
          type="text"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
        />
        <div className="flex gap-2 items-center w-full">
          <input
            id="price"
            value={price}
            onChange={onChange}
            placeholder="Price"
            type="number"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
          />
          <IndianRupee className="text-blue-600" size={20} />
        </div>
      </div>
    </div>

    {/* Description */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <AlignLeft className="text-blue-600" size={20} />
        Description
      </label>
      <textarea
        id="description"
        onChange={onChange}
        placeholder="Tell us about your car..."
        value={description}
        rows="4"
        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
      ></textarea>
    </div>

    {/* Images */}
    <div>
      <label className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
        <ImagePlus className="text-blue-600" size={20} />
        Upload Images
      </label>
      <p className="text-sm text-gray-500 mb-2">First image will be your cover (max 6 images)</p>
      <input
        id="images"
        type="file"
        multiple
        accept=".jpg,.png,.jpeg"
        onChange={onChange}
        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition"
      />

      {/* Preview */}
      <div className="flex flex-wrap gap-3 mt-4">
        {imagesPreview.map((preview, index) => (
          <img
            key={index}
            src={preview}
            alt="Preview"
            className="w-24 h-24 object-cover rounded-md border border-gray-300"
          />
        ))}
      </div>
    </div>

    {/* Submit */}
    <button
      type="submit"
      className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-blue-600 text-white font-semibold shadow-md hover:bg-blue-700 transition duration-300"
    >
      <Send size={18} />
      {loading ? "Submitting..." : "Submit Listing"}
    </button>
  </form>
</main>

    );
};

export default CreateListing;
