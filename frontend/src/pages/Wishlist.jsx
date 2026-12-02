import { Link } from 'react-router-dom'
import { Banner } from '../components/Bits'
import ProductCard from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { cdn } from '../lib'

export default function Wishlist() {
  const { wishlistProducts, toggleWish } = useCart()

  return (
    <>
      <Banner title="My Wishlist" to="/wishlist" img={cdn('files/slide-04_27e6e2a2-94c8-490b-9dd6-d3308b5a9a7a.jpg', 1600)}>
        Save your favorite auto parts and performance upgrades for later.
      </Banner>
      <section className="pb-[100px] pt-[60px]">
        <div className="container-b">
          {wishlistProducts.length === 0 ? (
            <div className="rounded-[5px] border border-line bg-soft px-6 py-16 text-center">
              <h3 className="mb-3 text-[24px] font-semibold text-black">Your wishlist is empty</h3>
              <p className="mb-6 text-[15px] text-body">Explore our catalog and click the heart icon on any product to save it here.</p>
              <Link to="/collections/all" className="btn-fill hk">Browse All Products</Link>
            </div>
          ) : (
            <>
              <div className="mb-8 flex items-center justify-between">
                <h2 className="text-[24px] font-semibold text-black">
                  Saved Items ({wishlistProducts.length})
                </h2>
                <Link to="/collections/all" className="text-[14px] font-semibold text-primary hover:underline">
                  Continue Shopping
                </Link>
              </div>
              <div className="row-b gap-y-[30px]">
                {wishlistProducts.map((p) => (
                  <div key={p._id || p.handle} className="w-full px-3 sm:w-1/2 lg:w-1/3 xl:w-1/4">
                    <div className="relative h-full">
                      <ProductCard p={p} />
                      <button
                        type="button"
                        onClick={() => toggleWish(p.handle)}
                        className="mt-2 w-full rounded-[4px] border border-line bg-white py-2 text-[12px] font-semibold uppercase tracking-wide text-body hover:border-primary hover:text-primary"
                      >
                        Remove from Wishlist
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  )
}
