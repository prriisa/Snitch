import HeroBanner from '../components/HeroBanner'
import ShopByCategory from '../components/ShopByCategory'
import ShopYourSize from '../components/ShopBySize'
import ShopByOccasion from '../components/ShopByOccasion'
import ShopByPrice from '../components/ShopByPrice'
import Footer from '../components/Footer'
import ProductsPage from './ProductsPage'

const MainPage = () => {
  return (
    <div>
        <HeroBanner/>
        <ShopByCategory/>
        <ShopYourSize/>
        <ShopByOccasion/>
        <ShopByPrice/>
        <ProductsPage/>
        <Footer/>
    </div>
  )
}

export default MainPage