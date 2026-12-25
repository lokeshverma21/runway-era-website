import { assets } from '@/assets'
import CartTotal from '@/components/CartTotal'
import Container from '@/components/layout/Container'
import Button from '@/components/ui/Button'
import { clearCart } from '@/features/cart/cartSlice';
import { formatMoney } from '@/utils/productUtils';
import axios from 'axios';
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

function PlaceOrder() {

const dispatch = useDispatch();
const [method, setMethod] = useState('cod');
const { cartItems, totalPrice } = useSelector((state) => state.cart);
const currency = useSelector((state) => state.currency?.currency ?? "$");
const [formData, setFormData] = useState({
    firstName:'',
    lastName:'',
    email:'',
    street:'',
    city:'',
    state:'',
    zipcode:'',
    country:'',
    phone:''
});

const token = useSelector((state) => state.auth.token);
const navigate = useNavigate();

const onChangeHandler = (e) => {
    const name = e.target.name
    const value = e.target.value

    setFormData(data => ({...data, [name]:value}))
}

const onSubmitHandler = async (e) => {
    e.preventDefault()

    if (!cartItems.length) {
        toast.error("Your cart is empty!")
        return;
    }

    const orderData = {
        items: cartItems.map(item => ({
            productId: item.productId,
            size: item.size || "M",
            quantity: item.quantity
        })),
        amount: totalPrice + 10, 
        address: { ...formData }, 
        paymentMethod: method
    };

    if (method === "cod") {

        try {
            const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/orders/place-order`, JSON.stringify(orderData),{
                headers:{
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                }
            })
    
            if (response.data.success) {
                toast.success(response.data.message)
                dispatch(clearCart())
                navigate('/orders')
            }else{
                toast.error(response.data.message || "Something went wrong!")
            }
        } catch (error) {
            console.log(error.message)
            toast.error(error.response?.data?.message || "Failed to place order please try again!")
        }

    } else if (method === "stripe") {
        try {
            const responseStripe = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/orders/place-order-stripe`,
                JSON.stringify(orderData),
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
    
            console.log(responseStripe.data);
    
            if (responseStripe.data.success) {
                const { session_url } = responseStripe.data.data; // Fixing data extraction
                window.location.replace(session_url);
            } else {
                toast.error(responseStripe.data.message || "Something went wrong!");
            }
        } catch (error) {
            console.log(error.message);
            toast.error("Failed to place order, please try again!");
        }    

    }else if (method === "razorpay") {
        toast.warning("Razorpay payments are disabled for now!")
    }


}

const inputClass =
    'w-full rounded-[2px] border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle transition-colors hover:border-neutral-400 focus-visible:border-border-strong focus-visible:outline-none';

return (
    <div className='border-t border-border bg-background'>
      {/* Header */}
      <div className='border-b border-border bg-surface py-10 sm:py-12'>
        <Container className='flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-[11px] font-medium uppercase tracking-[0.18em] text-accent'>
              Checkout
            </p>
            <h1 className='font-display mt-2 text-3xl sm:text-5xl text-foreground'>
              Delivery &amp; Payment
            </h1>
          </div>
          <Link
            to='/cart'
            className='text-xs uppercase tracking-[0.12em] text-foreground-muted underline underline-offset-4 hover:text-foreground'
          >
            Back to Bag
          </Link>
        </Container>
      </div>

      <Container className='py-10 sm:py-14'>
        <form onSubmit={onSubmitHandler} className='grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_0.95fr] lg:gap-14'>

          {/* Delivery Information */}
          <div className='flex flex-col gap-5'>
            <h2 className='border-b border-border pb-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground'>
              Delivery Information
            </h2>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='firstName' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>First name</label>
                <input id='firstName' required onChange={onChangeHandler} name='firstName' value={formData.firstName} className={inputClass} type="text" placeholder='First name'/>
              </div>
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='lastName' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>Last name</label>
                <input id='lastName' required onChange={onChangeHandler} name='lastName' value={formData.lastName} className={inputClass} type="text" placeholder='Last name'/>
              </div>
            </div>

            <div className='flex flex-col gap-1.5'>
              <label htmlFor='email' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>Email address</label>
              <input id='email' required onChange={onChangeHandler} name='email' value={formData.email} className={inputClass} type="email" placeholder='you@example.com'/>
            </div>

            <div className='flex flex-col gap-1.5'>
              <label htmlFor='street' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>Street address</label>
              <input id='street' required onChange={onChangeHandler} name='street' value={formData.street} className={inputClass} type="text" placeholder='Street address'/>
            </div>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='city' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>City</label>
                <input id='city' required onChange={onChangeHandler} name='city' value={formData.city} className={inputClass} type="text" placeholder='City'/>
              </div>
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='state' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>State</label>
                <input id='state' required onChange={onChangeHandler} name='state' value={formData.state} className={inputClass} type="text" placeholder='State'/>
              </div>
            </div>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='zipcode' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>Zip code</label>
                <input id='zipcode' required onChange={onChangeHandler} name='zipcode' value={formData.zipcode} className={inputClass} type="number" placeholder='Zip code'/>
              </div>
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='country' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>Country</label>
                <input id='country' required onChange={onChangeHandler} name='country' value={formData.country} className={inputClass} type="text" placeholder='Country'/>
              </div>
            </div>

            <div className='flex flex-col gap-1.5'>
              <label htmlFor='phone' className='text-[11px] font-medium uppercase tracking-[0.08em] text-foreground-muted'>Phone</label>
              <input id='phone' required onChange={onChangeHandler} name='phone' value={formData.phone} className={inputClass} type="number" placeholder='Phone number'/>
            </div>
          </div>

          {/* Summary & Payment */}
          <div className='flex flex-col gap-6'>
            <div className='rounded-[2px] border border-border bg-surface p-6'>
              {cartItems.length > 0 && (
                <div className='mb-6 border-b border-border pb-5'>
                  <h2 className='mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-foreground'>
                    Items ({cartItems.length})
                  </h2>
                  <ul className='flex flex-col gap-3 max-h-56 overflow-y-auto pr-1'>
                    {cartItems.map((item) => {
                      const product = typeof item.productId === 'object' && item.productId !== null ? item.productId : null;
                      const id = product ? product._id : item.productId;
                      return (
                        <li key={`${id}-${item.size}`} className='flex items-center gap-3 text-sm'>
                          <div className='h-14 w-11 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface-muted'>
                            {product?.image?.[0] && (
                              <img src={product.image[0]} alt={product.name || ''} className='h-full w-full object-cover object-top' />
                            )}
                          </div>
                          <div className='min-w-0 flex-1'>
                            <p className='truncate font-medium text-foreground'>{product?.name || 'Product'}</p>
                            <p className='text-xs text-foreground-subtle'>Size {item.size} &middot; Qty {item.quantity}</p>
                          </div>
                          <p className='shrink-0 font-medium text-foreground'>
                            {currency}{formatMoney((Number(product?.price) || 0) * item.quantity)}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <CartTotal />
            </div>

            <div className='rounded-[2px] border border-border bg-background p-6'>
              <h2 className='mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-foreground'>
                Payment Method
              </h2>

              <div className='flex flex-col gap-3'>
                <div onClick={()=> setMethod('stripe')} className={`flex items-center gap-3 rounded-[2px] border p-3.5 cursor-pointer transition-colors ${method === 'stripe' ? 'border-border-strong bg-surface' : 'border-border hover:border-neutral-400'}`}>
                  <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-500 border-green-500' : 'border-neutral-400'}`}></p>
                  <img src={assets.stripeLogo} className='h-5 mx-2' alt="Stripe" />
                </div>
                <div onClick={()=> setMethod('razorpay')} className={`flex items-center gap-3 rounded-[2px] border p-3.5 cursor-pointer transition-colors ${method === 'razorpay' ? 'border-border-strong bg-surface' : 'border-border hover:border-neutral-400'}`}>
                  <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'razorpay' ? 'bg-green-500 border-green-500' : 'border-neutral-400'}`}></p>
                  <img src={assets.razorpayLogo} className='h-5 mx-2' alt="Razorpay" />
                </div>
                <div onClick={()=> setMethod('cod')} className={`flex items-center gap-3 rounded-[2px] border p-3.5 cursor-pointer transition-colors ${method === 'cod' ? 'border-border-strong bg-surface' : 'border-border hover:border-neutral-400'}`}>
                  <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-500 border-green-500' : 'border-neutral-400'}`}></p>
                  <p className='uppercase text-xs font-medium tracking-[0.1em] text-foreground'>Cash on Delivery</p>
                </div>
              </div>

              <Button type='submit' fullWidth size='lg' className='mt-6'>
                Place Order
              </Button>
            </div>
          </div>
        </form>
      </Container>
    </div>
  )
}

export default PlaceOrder
