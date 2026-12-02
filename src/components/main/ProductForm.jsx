
"use client";

import { useState } from "react";
import {
    Package,
    ImagePlus,
    Upload,
    X,
    Boxes,
    Tag,
} from "lucide-react";
import { imageUpload } from "@/lib/imageAction/imageUpload";

export default function ProductForm() {
    // const [productName, setProductName] = useState("");
    // const [quantity, setQuantity] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);

    // Image Select Handler
    const handleImageChange = (e) => {
        const selectedImage = e.target.files?.[0];

        if (!selectedImage) return;

        if (!selectedImage.type.startsWith("image/")) {
            alert("Please select a valid image");
            return;
        }

        setImage(selectedImage);

        // Create image preview
        const imageUrl = URL.createObjectURL(selectedImage);
        setPreview(imageUrl);
    };

    // Remove Image
    const handleRemoveImage = () => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setImage(null);
        setPreview("");
    };

    // Submit Handler
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) {
            alert("Please upload a product image");
            return;
        }

        try {
            setLoading(true);

            // Form data থেকে product information নেওয়া
            const formData = new FormData(e.target);
            const userData = Object.fromEntries(formData.entries());

            // Image upload
            // const imageUrl = await imageUpload(image);

            const imageUrl = await imageUpload(image)

            console.log("Product Data:", userData);
            console.log("Uploaded Image:", imageUrl);

            // Backend-এ পাঠানোর জন্য object তৈরি
            const productData = {
                ...userData,
                image: imageUrl?.url,
            };

            console.log(productData);

            handleRemoveImage();
            e.target.reset();

        } catch (error) {
            console.error(error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-12">

            <div className="max-w-2xl mx-auto">

                {/* Heading */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-blue-600 text-white p-3 rounded-xl">
                            <Package size={25} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">
                                Add New Product
                            </h1>

                            <p className="text-sm text-slate-500">
                                Add product information and upload an image.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Card */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Product Name */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                                <Tag size={17} />
                                Product Name
                            </label>

                            <input
                                type="text"
                                placeholder="Enter product name"
                                // value={productName}
                                // onChange={(e) => setProductName(e.target.value)}
                                name="porductName"
                                required
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                            />
                        </div>

                        {/* Quantity */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                                <Boxes size={17} />
                                Quantity
                            </label>

                            <input
                                type="number"
                                min="1"
                                placeholder="Enter product quantity"
                                // value={quantity}
                                // onChange={(e) => setQuantity(e.target.value)}
                                name="quantity"
                                required
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                            />
                        </div>

                        {/* Image Upload */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                                <ImagePlus size={17} />
                                Product Image
                            </label>

                            {!preview ? (
                                <label className="flex flex-col items-center justify-center w-full h-56 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition">

                                    <div className="bg-blue-100 text-blue-600 p-4 rounded-full mb-3">
                                        <Upload size={25} />
                                    </div>

                                    <p className="text-sm font-semibold text-slate-700">
                                        Click to upload image
                                    </p>

                                    <p className="text-xs text-slate-400 mt-2">
                                        PNG, JPG or WEBP
                                    </p>

                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </label>
                            ) : (
                                <div className="relative border border-slate-200 rounded-xl p-3">

                                    <img
                                        src={preview}
                                        alt="Product preview"
                                        className="w-full h-56 object-contain rounded-lg bg-slate-50"
                                    />

                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="absolute top-5 right-5 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
                                    >
                                        <X size={18} />
                                    </button>

                                    <p className="text-sm text-slate-600 mt-3 truncate">
                                        {image?.name}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            <Upload size={19} />

                            {loading ? "Uploading..." : "Add Product"}
                        </button>

                    </form>
                </div>

                <p className="text-center text-xs text-slate-400 mt-5">
                    Fill in all product details before submitting.
                </p>

            </div>
        </div>
    );
}
