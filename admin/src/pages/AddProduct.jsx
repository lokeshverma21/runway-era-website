import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ImagePlus, Loader2, X } from "lucide-react";
import { backendUrl } from "../App.jsx";

const AVAILABLE_SIZES = ["S", "M", "L", "XL", "XXL"];

function AddProduct() {
  const { token } = useOutletContext();

  const [images, setImages] = useState([null, null, null, null]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Men");
  const [subCategory, setSubCategory] = useState("Topwear");
  const [bestseller, setBestseller] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const previews = useMemo(
    () => images.map((file) => (file ? URL.createObjectURL(file) : null)),
    [images]
  );

  useEffect(() => {
    return () => {
      previews.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [previews]);

  const setImageAt = (index, file) => {
    setImages((prev) => {
      const next = [...prev];
      next[index] = file || null;
      return next;
    });
  };

  const toggleSize = (size) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size]
    );
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setCategory("Men");
    setSubCategory("Topwear");
    setBestseller(false);
    setSizes([]);
    setImages([null, null, null, null]);
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (images.every((img) => !img)) {
      toast.error("Please upload at least one product image.");
      return;
    }

    if (sizes.length === 0) {
      toast.error("Please select at least one product size.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("bestseller", bestseller);
      formData.append("sizes", JSON.stringify(sizes));

      images.forEach((file, idx) => {
        if (file) formData.append(`image${idx + 1}`, file);
      });

      const response = await axios.post(`${backendUrl}/products/add`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        toast.success(response.data.message);
        resetForm();
      } else {
        toast.error(response.data?.message || "Failed to add product.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to add product.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-[2px] border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle focus-visible:border-border-strong focus-visible:outline-none";

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
          Catalog
        </p>
        <h1 className="font-display mt-1 text-3xl sm:text-4xl font-bold text-foreground">
          Add Product
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Upload photography, pricing, and sizing details to publish a new item.
        </p>
      </div>

      <form
        onSubmit={onSubmitHandler}
        className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.95fr]"
      >
        {/* Left Details Column */}
        <div className="space-y-5 rounded-[2px] border border-border bg-background p-5 sm:p-6">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="product-name" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground">
              Product Name
            </label>
            <input
              id="product-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Tailored Wool Overshirt"
              required
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="product-desc" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground">
              Description
            </label>
            <textarea
              id="product-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the garment fit, finish, and details..."
              required
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="product-category" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground">
                Category
              </label>
              <select
                id="product-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Kids">Kids</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="product-subcategory" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground">
                Style Type
              </label>
              <select
                id="product-subcategory"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="Topwear">Topwear</option>
                <option value="Bottomwear">Bottomwear</option>
                <option value="Winterwear">Winterwear</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="product-price" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground">
                Price ($)
              </label>
              <input
                id="product-price"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="49.00"
                className={inputClass}
              />
            </div>
          </div>

          {/* Sizes */}
          <div>
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground">
              Available Sizes
            </p>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SIZES.map((size) => {
                const selected = sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleSize(size)}
                    className={`min-w-[48px] rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:border-border-strong"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bestseller */}
          <label htmlFor="bestseller" className="flex w-fit cursor-pointer items-center gap-2.5 pt-1 text-sm text-foreground">
            <input
              id="bestseller"
              type="checkbox"
              checked={bestseller}
              onChange={() => setBestseller((prev) => !prev)}
              className="h-4 w-4 rounded-[2px] accent-[#141414] cursor-pointer"
            />
            Mark as bestseller on storefront
          </label>
        </div>

        {/* Right Image Upload Column */}
        <div className="flex flex-col justify-between gap-6 rounded-[2px] border border-border bg-background p-5 sm:p-6">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground">
              Product Photography (Up to 4)
            </h2>
            <p className="mt-1 text-xs text-foreground-subtle">
              Portrait 3:4 images look best on the storefront. Max 10 MB per image.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {previews.map((preview, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-[3/4] overflow-hidden rounded-[2px] border border-dashed border-border bg-surface transition-colors hover:border-border-strong"
                >
                  <label
                    htmlFor={`image${idx + 1}`}
                    className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 text-center"
                  >
                    {preview ? (
                      <img
                        src={preview}
                        alt={`Upload preview ${idx + 1}`}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <>
                        <ImagePlus className="h-6 w-6 text-foreground-subtle" strokeWidth={1.4} />
                        <span className="text-[11px] uppercase tracking-[0.1em] text-foreground-subtle">
                          Image {idx + 1}
                        </span>
                      </>
                    )}
                    <input
                      id={`image${idx + 1}`}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => setImageAt(idx, e.target.files?.[0])}
                    />
                  </label>

                  {preview && (
                    <button
                      type="button"
                      onClick={() => setImageAt(idx, null)}
                      aria-label={`Remove image ${idx + 1}`}
                      className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-border bg-background/90 text-foreground hover:border-danger hover:text-danger cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={resetForm}
              disabled={submitting}
              className="rounded-[2px] border border-border px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-foreground hover:border-border-strong disabled:opacity-40 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-[2px] border border-primary bg-primary px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Publishing..." : "Publish Product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;
