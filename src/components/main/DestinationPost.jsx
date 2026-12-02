
"use client";

import { useState } from "react";
import {
    Save,
    Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function DestinationPost({ destinationCreate }) {
    const [formData, setFormData] = useState({
        destinationName: "",
        country: "",
        category: "",
        price: "",
        duration: "",
        departureDate: "",
        imageUrl: "",
        description: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;


        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCategoryChange = (value) => {
        setFormData((prev) => ({
            ...prev,
            category: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const result = await destinationCreate(formData)

        // Send formData to your backend API here
    };




    const handleCancel = () => {
        setFormData({
            destinationName: "",
            country: "",
            category: "",
            price: "",
            duration: "",
            departureDate: "",
            imageUrl: "",
            description: "",
        });
    };

    const inputClass =
        "h-9 rounded-none border-gray-200 bg-slate-50 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-cyan-500";

    return (
        <div className="min-h-screen bg-white px-4 py-6 sm:px-8">

            {/* Page Heading */}
            <h1 className="mb-12 text-3xl font-normal tracking-tight text-gray-900 sm:text-4xl">
                Add New Travel Package
            </h1>

            {/* Form Container */}
            <div className="mx-auto w-full max-w-[500px] border border-gray-100 bg-white p-6 shadow-md sm:p-6">

                <form onSubmit={handleSubmit} className="space-y-3">

                    {/* Destination Name */}
                    <div className="space-y-1.5">
                        <Label htmlFor="destinationName" className="text-xs font-medium">
                            Destination Name
                        </Label>

                        <Input
                            id="destinationName"
                            name="destinationName"
                            placeholder="Bali Paradise"
                            value={formData.destinationName}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />
                    </div>

                    {/* Country & Category */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <div className="space-y-1.5">
                            <Label htmlFor="country" className="text-xs font-medium">
                                Country
                            </Label>

                            <Input
                                id="country"
                                name="country"
                                placeholder="Indonesia"
                                value={formData.country}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">
                                Category
                            </Label>

                            <Select
                                value={formData.category}
                                onValueChange={handleCategoryChange}
                                required
                            >
                                <SelectTrigger className={inputClass}>
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectItem value="Beach">Beach</SelectItem>
                                    <SelectItem value="Mountain">Mountain</SelectItem>
                                    <SelectItem value="Adventure">Adventure</SelectItem>
                                    <SelectItem value="Historical">Historical</SelectItem>
                                    <SelectItem value="City Tour">City Tour</SelectItem>
                                    <SelectItem value="Wildlife">Wildlife</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                    </div>

                    {/* Price & Duration */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <div className="space-y-1.5">
                            <Label htmlFor="price" className="text-xs font-medium">
                                Price (USD)
                            </Label>

                            <Input
                                id="price"
                                name="price"
                                type="number"
                                min="0"
                                placeholder="e.g., 1299"
                                value={formData.price}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="duration" className="text-xs font-medium">
                                Duration
                            </Label>

                            <Input
                                id="duration"
                                name="duration"
                                placeholder="e.g., 7 Days/6 Nights"
                                value={formData.duration}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                    </div>

                    {/* Departure Date */}
                    <div className="space-y-1.5">
                        <Label htmlFor="departureDate" className="text-xs font-medium">
                            Departure Date
                        </Label>

                        <Input
                            id="departureDate"
                            name="departureDate"
                            type="date"
                            value={formData.departureDate}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />
                    </div>

                    {/* Image URL */}
                    <div className="space-y-1.5">
                        <Label htmlFor="imageUrl" className="text-xs font-medium">
                            Image URL
                        </Label>

                        <Input
                            id="imageUrl"
                            name="imageUrl"
                            type="url"
                            placeholder="https://example.com/image.jpg"
                            value={formData.imageUrl}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <Label htmlFor="description" className="text-xs font-medium">
                            Description
                        </Label>

                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Describe the travel experience..."
                            value={formData.description}
                            onChange={handleChange}
                            className="min-h-[94px] resize-none rounded-none border-gray-200 bg-slate-50 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-cyan-500"
                            required
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col-reverse justify-end gap-2 pt-3 sm:flex-row">

                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            className="h-9 rounded-none border-red-400 px-4 text-xs font-medium text-red-500 hover:bg-red-50 hover:text-red-600"
                        >
                            <Trash2 size={14} />
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            className="h-9 rounded-none bg-cyan-600 px-4 text-xs font-medium text-white hover:bg-cyan-700"
                        >
                            <Save size={14} />
                            Add Travel Package
                        </Button>

                    </div>

                </form>
            </div>
        </div>
    );
}
