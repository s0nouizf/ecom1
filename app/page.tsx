"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ShoppingBag, Heart, Star, Filter, Search, Check, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { useCart } from "./context/cart-context"
import { CartSheet } from "./components/cart-sheet"
import { useToast, ToastContainer } from "./components/toast"

const categories = [
  { id: "all", name: "Tous les produits", count: 24 },
  { id: "vetements", name: "Vêtements", count: 12 },
  { id: "lingerie", name: "Lingerie", count: 8 },
  { id: "sous-vetements", name: "Sous-vêtements", count: 4 },
]

const products = [
  {
    id: 1,
    name: "Robe d'été fleurie",
    price: 45.99,
    originalPrice: 59.99,
    category: "vetements",
    images: ["/images/robe-fleurie-1.webp", "/images/robe-fleurie-2.jpeg"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Noir à fleurs rouges", "Bleu à fleurs blanches", "Blanc à fleurs roses"],
    rating: 4.8,
    reviews: 124,
    isNew: true,
    isSale: true,
  },
  {
    id: 2,
    name: "Ensemble lingerie dentelle",
    price: 32.99,
    category: "lingerie",
    images: ["/images/lingerie-dentelle-1.jpeg", "/images/lingerie-dentelle-2.jpeg"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Noir", "Rouge", "Nude"],
    rating: 4.9,
    reviews: 89,
    isNew: false,
    isSale: false,
  },
  {
    id: 3,
    name: "Robe moulante tie-dye",
    price: 39.99,
    category: "vetements",
    images: ["/images/jean-skinny-1.webp", "/images/jean-skinny-2.webp"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Marron-Rouge", "Bleu-Noir", "Rose-Violet"],
    rating: 4.7,
    reviews: 156,
    isNew: false,
    isSale: false,
  },
  {
    id: 4,
    name: "Nuisette en dentelle",
    price: 24.99,
    category: "sous-vetements",
    images: ["/images/soutien-gorge-1.webp", "/images/soutien-gorge-2.webp"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Noir", "Rouge", "Rose"],
    rating: 4.6,
    reviews: 78,
    isNew: true,
    isSale: false,
  },
  {
    id: 5,
    name: "Ensemble combinaison + jupe",
    price: 55.99,
    originalPrice: 79.99,
    category: "vetements",
    images: ["/images/blouse-soie-1.jpeg", "/images/blouse-soie-2.jpeg"],
    sizes: ["XS", "S", "M", "L"],
    colors: ["Noir + Rose", "Noir + Bleu", "Noir + Violet"],
    rating: 4.9,
    reviews: 92,
    isNew: false,
    isSale: true,
  },
  {
    id: 6,
    name: "Body en dentelle premium",
    price: 28.99,
    category: "lingerie",
    images: ["/images/lingerie-dentelle-1.jpeg", "/images/lingerie-dentelle-2.jpeg"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Noir", "Blanc", "Rouge"],
    rating: 4.8,
    reviews: 67,
    isNew: true,
    isSale: false,
  },
]

interface ProductCardProps {
  product: {
    id: number
    name: string
    price: number
    originalPrice?: number
    category: string
    images: string[]
    sizes: string[]
    colors: string[]
    rating: number
    reviews: number
    isNew: boolean
    isSale: boolean
  }
  onAddToCart: (product: any, size: string, color: string) => void
}

function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0])
  const [selectedColor, setSelectedColor] = useState(product.colors[0])
  const [isAdding, setIsAdding] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const handleAddToCart = async () => {
    setIsAdding(true)
    await new Promise((resolve) => setTimeout(resolve, 300))
    onAddToCart(product, selectedSize, selectedColor)
    setIsAdding(false)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 2000)
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length)
  }

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-0 shadow-md">
      <div className="relative overflow-hidden">
        <Image
          src={product.images[currentImageIndex] || "/placeholder.svg"}
          alt={product.name}
          width={300}
          height={400}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Navigation des images */}
        {product.images.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={prevImage}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={nextImage}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            {/* Indicateurs de photos */}
            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1">
              {product.images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentImageIndex ? "bg-white" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.isNew && <Badge className="bg-green-500 hover:bg-green-600">Nouveau</Badge>}
          {product.isSale && <Badge className="bg-red-500 hover:bg-red-600">Promo</Badge>}
        </div>
        <Button variant="ghost" size="icon" className="absolute top-3 right-3 bg-white/80 hover:bg-white">
          <Heart className="w-4 h-4" />
        </Button>

        {/* Animation d'ajout au panier */}
        {justAdded && (
          <div className="absolute inset-0 bg-green-500/20 backdrop-blur-sm flex items-center justify-center">
            <div className="bg-white rounded-full p-3 animate-bounce">
              <Check className="w-6 h-6 text-green-500" />
            </div>
          </div>
        )}
      </div>

      {/* Le reste du composant reste identique */}
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>

        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-gray-600 ml-1">
              {product.rating} ({product.reviews})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl font-bold text-pink-600">{product.price.toFixed(2)} €</span>
          {product.originalPrice && (
            <span className="text-sm text-gray-500 line-through">{product.originalPrice.toFixed(2)} €</span>
          )}
        </div>

        {/* Sélection de la taille */}
        <div className="mb-3">
          <p className="text-sm text-gray-600 mb-2">Taille:</p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <Button
                key={size}
                variant={selectedSize === size ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSize(size)}
                className={`text-xs h-8 px-3 ${
                  selectedSize === size ? "bg-pink-500 hover:bg-pink-600 text-white" : "hover:bg-pink-50"
                }`}
              >
                {size}
              </Button>
            ))}
          </div>
        </div>

        {/* Sélection de la couleur */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Couleur:</p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((color) => (
              <Button
                key={color}
                variant={selectedColor === color ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedColor(color)}
                className={`text-xs h-8 px-3 ${
                  selectedColor === color ? "bg-purple-500 hover:bg-purple-600 text-white" : "hover:bg-purple-50"
                }`}
              >
                {color}
              </Button>
            ))}
          </div>
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={isAdding || justAdded}
          className={`w-full transition-all duration-300 ${
            justAdded
              ? "bg-green-500 hover:bg-green-600"
              : "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
          }`}
        >
          {isAdding ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Ajout...
            </>
          ) : justAdded ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Ajouté !
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4 mr-2" />
              Ajouter au panier
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("featured")
  const [searchQuery, setSearchQuery] = useState("")
  const { addToCart, cartItems } = useCart()
  const { toasts, addToast, removeToast } = useToast()

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price
      case "price-high":
        return b.price - a.price
      case "rating":
        return b.rating - a.rating
      case "newest":
        return b.isNew ? 1 : -1
      default:
        return 0
    }
  })

  const totalCartItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const onAddToCart = (product: any, size: string, color: string) => {
    addToCart(product, size, color)
    addToast(`${product.name} ajouté au panier (${size}, ${color})`, "success")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-pink-100">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                Boutique Élégance
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Rechercher un produit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Button variant="ghost" size="icon">
                <Heart className="w-5 h-5" />
              </Button>
              <CartSheet>
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="w-5 h-5" />
                  {totalCartItems > 0 && (
                    <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full p-0 flex items-center justify-center text-xs">
                      {totalCartItems}
                    </Badge>
                  )}
                </Button>
              </CartSheet>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-600/10 to-purple-600/10" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Collection Printemps
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Découvrez notre nouvelle collection de vêtements et lingerie, conçue pour sublimer votre style avec élégance
            et confort.
          </p>
          <Button
            size="lg"
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
          >
            Découvrir la collection
          </Button>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Categories & Filters */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="flex-1">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category.id)}
                  className={
                    selectedCategory === category.id
                      ? "bg-gradient-to-r from-pink-500 to-purple-600"
                      : "hover:bg-pink-50"
                  }
                >
                  {category.name}
                  <Badge variant="secondary" className="ml-2">
                    {category.count}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Mis en avant</SelectItem>
                <SelectItem value="newest">Nouveautés</SelectItem>
                <SelectItem value="price-low">Prix croissant</SelectItem>
                <SelectItem value="price-high">Prix décroissant</SelectItem>
                <SelectItem value="rating">Mieux notés</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Rechercher un produit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </div>

        {sortedProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Aucun produit trouvé pour cette recherche.</p>
          </div>
        )}
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">Boutique Élégance</h3>
              <p className="text-gray-400">Votre destination mode pour des vêtements et lingerie de qualité.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Catégories</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white">
                    Vêtements
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Lingerie
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Sous-vêtements
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Service Client</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Livraison
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Retours
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Suivez-nous</h4>
              <p className="text-gray-400 mb-2">Instagram: @boutique_elegance</p>
              <p className="text-gray-400">Email: contact@boutique-elegance.fr</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Boutique Élégance. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
