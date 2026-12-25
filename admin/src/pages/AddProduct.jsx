import React, { useEffect, useMemo, useState } from 'react'
import { assets } from '../assets/paths';
import axios from "axios";
import { backendUrl } from "../App.jsx"
import { useOutletContext } from 'react-router-dom';
import { toast } from 'react-toastify';

function AddProduct() {

    const { token } = useOutletContext();

    const [image1, setImage1] = useState(false)
    const [image2, setImage2] = useState(false)
    const [image3, setImage3] = useState(false)
    const [image4, setImage4] = useState(false)

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [price, setPrice] = useState('')
    const [category, setCategory] = useState("Men")
    const [subCategory, setSubCategory] = useState("Topwear")
    const [bestseller, setBestseller] = useState(false)
    const [sizes, setSizes] = useState([]);

    const preview1 = useMemo(() => (image1 ? URL.createObjectURL(image1) : null), [image1]);
    const preview2 = useMemo(() => (image2 ? URL.createObjectURL(image2) : null), [image2]);
    const preview3 = useMemo(() => (image3 ? URL.createObjectURL(image3) : null), [image3]);
    const preview4 = useMemo(() => (image4 ? URL.createObjectURL(image4) : null), [image4]);

    useEffect(() => () => { if (preview1) URL.revokeObjectURL(preview1); }, [preview1]);
    useEffect(() => () => { if (preview2) URL.revokeObjectURL(preview2); }, [preview2]);
    useEffect(() => () => { if (preview3) URL.revokeObjectURL(preview3); }, [preview3]);
    useEffect(() => () => { if (preview4) URL.revokeObjectURL(preview4); }, [preview4]);

    const resetForm = () => {
        setName('')
        setDescription('')
        setPrice('')
        setCategory("Men")
        setSubCategory("Topwear")
        setBestseller(false)
        setSizes([])
        setImage1(false)
        setImage2(false)
        setImage3(false)
        setImage4(false)
    };

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        if (!image1 && !image2 && !image3 && !image4) {
            toast.error("Please upload at least one product image.");
            return;
        }

        if (sizes.length === 0) {
            toast.error("Please select at least one product size.");
            return;
        }

        try {
            const formData = new FormData()

            formData.append("name", name)
            formData.append("description", description)
            formData.append("price", price)
            formData.append("category", category)
            formData.append("subCategory", subCategory)
            formData.append("bestseller", bestseller)
            formData.append("sizes", JSON.stringify(sizes))

            image1 && formData.append("image1", image1)
            image2 && formData.append("image2", image2)
            image3 && formData.append("image3", image3)
            image4 && formData.append("image4", image4)

            const response = await axios.post(
                backendUrl + "/products/add",
                formData,
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (response.data.success) {
                toast.success(response.data.message)
                resetForm();
            } else {
                toast.error(response.data?.message || "Failed to add product.");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || "Failed to add product.");
        }
    }


  return (
    <form onSubmit={onSubmitHandler} className='flex flex-col w-full items-start gap-3'>
        <div>
            <p className='mb-2'>Upload Image</p>

            <div className='flex gap-2'>
                <label htmlFor="image1" className='cursor-pointer'>
                    <img className='w-20' src={preview1 || assets.uploadIcon} alt="upload image" />
                    <input onChange={(e) => setImage1(e.target.files[0] || false)} type="file" accept="image/*" id='image1' hidden/>
                </label>
                <label htmlFor="image2" className='cursor-pointer'>
                    <img className='w-20' src={preview2 || assets.uploadIcon} alt="upload image" />
                    <input onChange={(e) => setImage2(e.target.files[0] || false)} type="file" accept="image/*" id='image2' hidden/>
                </label>
                <label htmlFor="image3" className='cursor-pointer'>
                    <img className='w-20' src={preview3 || assets.uploadIcon} alt="upload image" />
                    <input onChange={(e) => setImage3(e.target.files[0] || false)} type="file" accept="image/*" id='image3' hidden/>
                </label>
                <label htmlFor="image4" className='cursor-pointer'>
                    <img className='w-20' src={preview4 || assets.uploadIcon} alt="upload image" />
                    <input onChange={(e) => setImage4(e.target.files[0] || false)} type="file" accept="image/*" id='image4' hidden/>
                </label>
            </div>
        </div>

        <div className='w-full'>
            <p className='mb-2'>Product name</p>
            <input type="text" onChange={(e) => setName(e.target.value)} value={name} placeholder='Type here' required className='w-full max-w-[500px] px-3 py-2 border border-gray-300 rounded-xs bg-white'/>
        </div>

        <div className='w-full'>
            <p className='mb-2'>Product description</p>
            <textarea type="text" onChange={(e) => setDescription(e.target.value)} value={description} placeholder='Write content here' required className='w-full max-w-[500px] px-3 py-2 border border-gray-300 rounded-xs bg-white'/>
        </div>


        <div className='flex flex-col sm:flex-row gap-2 w-full sm:gap-8'>
            <div>
                <p>Product category</p>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className='border border-gray-300 rounded-xs bg-white px-3 py-2 w-full'>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                </select>
            </div>

            <div>
                <p>Sub category</p>
                <select value={subCategory} onChange={(e) => setSubCategory(e.target.value)} className='border border-gray-300 rounded-xs bg-white px-3 py-2 w-full'>
                    <option value="Topwear">Topwear</option>
                    <option value="Bottomwear">Bottomwear</option>
                    <option value="Winterwear">Winterwear</option>
                </select>
            </div>

            <div>
                <p>Product price</p>
                <input type="number" min="0.01" step="0.01" required onChange={(e) => setPrice(e.target.value)} value={price} placeholder='100' className='w-full sm:w-[120px] border border-gray-300 rounded-xs bg-white px-3 py-2'/>
            </div>
        </div>

        <div>
            <p className='mb-2'>Product sizes</p>
            <div className='flex gap-3'>
                <div onClick={() => setSizes(prev => prev.includes("S") ? prev.filter(item => item !== "S") : [...prev, "S"])}>
                    <p className={`${sizes.includes("S") ? "bg-pink-100" : "bg-slate-200"} px-3 py-1 cursor-pointer`}>S</p>
                </div>

                <div onClick={() => setSizes(prev => prev.includes("M") ? prev.filter(item => item !== "M") : [...prev, "M"])}>
                    <p className={`${sizes.includes("M") ? "bg-pink-100" : "bg-slate-200"} px-3 py-1 cursor-pointer`}>M</p>
                </div>

                <div onClick={() => setSizes(prev => prev.includes("L") ? prev.filter(item => item !== "L") : [...prev, "L"])}>
                    <p className={`${sizes.includes("L") ? "bg-pink-100" : "bg-slate-200"} px-3 py-1 cursor-pointer`}>L</p>
                </div>

                <div onClick={() => setSizes(prev => prev.includes("XL") ? prev.filter(item => item !== "XL") : [...prev, "XL"])}>
                    <p className={`${sizes.includes("XL") ? "bg-pink-100" : "bg-slate-200"} px-3 py-1 cursor-pointer`}>XL</p>
                </div>

                <div onClick={() => setSizes(prev => prev.includes("XXL") ? prev.filter(item => item !== "XXL") : [...prev, "XXL"])}>
                    <p className={`${sizes.includes("XXL") ? "bg-pink-100" : "bg-slate-200"} px-3 py-1 cursor-pointer`}>XXL</p>
                </div>
            </div>
        </div>


        <div className='flex gap-2 mt-2 items-center'>
            <input onChange={() => setBestseller(prev => !prev)} checked={bestseller} type="checkbox" id='bestseller' />
            <label className='cursor-pointer' htmlFor="bestseller">Add to bestseller</label>
        </div>

        <button className='w-32 py-3 mt-4 bg-black text-white cursor-pointer hover:font-medium transition-all' type='submit'>Add Product</button>
    </form>
  )
}

export default AddProduct