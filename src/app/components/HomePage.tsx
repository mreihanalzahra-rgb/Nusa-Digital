import { ArrowRight, Mouse, Keyboard, Headphones, HardDrive, Star, Zap, TrendingUp, Shield, Truck } from "lucide-react";
import { Product } from "../types/product";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { formatRupiah } from "../utils/format";

interface HomePageProps {
  onShopNow: () => void;
  onCategoryClick: (category: string) => void;
  onProductClick: (product: Product) => void;
  featuredProducts: Product[];
}

export function HomePage({ onShopNow, onCategoryClick, onProductClick, featuredProducts }: HomePageProps) {
  const categories = [
    {
      name: "Mouse",
      icon: Mouse,
      image: "https://images.unsplash.com/photo-1628832307345-7404b47f1751?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjBtb3VzZXxlbnwxfHx8fDE3NjcxMzE2MjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
      description: "Mouse gaming presisi dan nirkabel"
    },
    {
      name: "Keyboard",
      icon: Keyboard,
      image: "https://images.unsplash.com/photo-1626958390898-162d3577f293?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWNoYW5pY2FsJTIwa2V5Ym9hcmR8ZW58MXx8fHwxNzY3MTEwOTcwfDA&ixlib=rb-4.1.0&q=80&w=1080",
      description: "Keyboard mekanis dan nirkabel"
    },
    {
      name: "Audio",
      icon: Headphones,
      image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400",
      description: "Headphone dan speaker premium"
    },
    {
      name: "Penyimpanan",
      icon: HardDrive,
      image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400",
      description: "SSD, HDD, dan penyimpanan eksternal"
    }
  ];

  const features = [
    {
      icon: Truck,
      title: "Gratis Ongkir",
      description: "Untuk belanja di atas Rp750.000"
    },
    {
      icon: Shield,
      title: "Garansi 2 Tahun",
      description: "Untuk semua produk"
    },
    {
      icon: Zap,
      title: "Pengiriman Cepat",
      description: "2–3 hari kerja"
    },
    {
      icon: TrendingUp,
      title: "Harga Terbaik",
      description: "Jaminan harga bersaing"
    }
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1733945761533-727f49908d70?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjBjb21wdXRlciUyMHNldHVwfGVufDF8fHx8MTc2NzIwMjEyMXww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Setup komputer gaming"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/60"></div>
        </div>

        {/* Glowing Effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '1s' }}></div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="mb-6 inline-block">
            <span className="bg-blue-600/20 text-blue-400 px-4 py-2 rounded-full text-sm border border-blue-500/30">
              Aksesori Komputer Premium
            </span>
          </div>
          
          <h1 className="text-white mb-6 max-w-4xl mx-auto">
            Tingkatkan Setup Anda bersama <span className="text-blue-500">Nusa Digital</span>
          </h1>
          
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Temukan periferal komputer, perlengkapan gaming, dan aksesori teknologi premium.
            Dari mouse presisi tinggi hingga keyboard mekanis, semuanya tersedia untuk menyempurnakan pengalaman Anda.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={onShopNow}
              className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-4 rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 flex items-center gap-2 group"
            >
              Belanja Sekarang
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onShopNow}
              className="bg-gray-800/80 backdrop-blur-sm text-white px-8 py-4 rounded-lg hover:bg-gray-700 transition-all border border-gray-700 flex items-center gap-2"
            >
              Lihat Produk
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-16">
            <div>
              <div className="text-blue-500 mb-1">24+</div>
              <div className="text-gray-400 text-sm">Produk</div>
            </div>
            <div>
              <div className="text-blue-500 mb-1">4.8★</div>
              <div className="text-gray-400 text-sm">Rating Rata-rata</div>
            </div>
            <div>
              <div className="text-blue-500 mb-1">10K+</div>
              <div className="text-gray-400 text-sm">Pelanggan Puas</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-gray-900/50 border-y border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h3 className="text-white text-sm">{feature.title}</h3>
                  <p className="text-gray-400 text-xs">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-white mb-3">Belanja Berdasarkan Kategori</h2>
            <p className="text-gray-400">Temukan kebutuhan yang tepat untuk setup ideal Anda</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <button
                key={index}
                onClick={() => onCategoryClick(category.name)}
                className="group relative overflow-hidden rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/50 transition-all duration-300"
              >
                <div className="aspect-[4/3] relative overflow-hidden">
                  <ImageWithFallback
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-blue-600/20 backdrop-blur-sm rounded-lg flex items-center justify-center border border-blue-500/30">
                      <category.icon className="w-5 h-5 text-blue-400" />
                    </div>
                    <h3 className="text-white">{category.name}</h3>
                  </div>
                  <p className="text-gray-400 text-sm">{category.description}</p>
                </div>

                <div className="absolute top-4 right-4 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-white" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-white mb-2">Produk Pilihan</h2>
              <p className="text-gray-400">Pilihan terbaik untuk setup gaming dan produktivitas Anda</p>
            </div>
            <button
              onClick={onShopNow}
              className="text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-2"
            >
              Lihat Semua
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 4).map((product) => (
              <div
                key={product.id}
                className="group bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all"
              >
                <button
                  onClick={() => onProductClick(product)}
                  className="w-full text-left"
                >
                  <div className="aspect-square relative overflow-hidden bg-gray-800">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {product.rating >= 4.5 && (
                      <div className="absolute top-3 left-3 bg-yellow-500 text-black px-2 py-1 rounded-lg text-xs flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current" />
                        Paling Laris
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4">
                    <div className="text-xs text-gray-400 mb-1">{product.category}</div>
                    <h3 className="text-white mb-2 line-clamp-2">{product.name}</h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < Math.floor(product.rating)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-700"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-400">({product.reviews})</span>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <span className="text-blue-500">{formatRupiah(product.price)}</span>
                      {product.inStock ? (
                        <span className="text-xs text-green-500">Tersedia</span>
                      ) : (
                        <span className="text-xs text-red-500">Stok Habis</span>
                      )}
                    </div>
                  </div>
                </button>

                <div className="px-4 pb-4">
                  <button
                    onClick={() => onProductClick(product)}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    Lihat Detail
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-900/20 via-black to-black border-y border-blue-900/30 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgb(59, 130, 246) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>
        
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600 rounded-full filter blur-3xl opacity-10"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="mb-6">
            <Zap className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h2 className="text-white mb-4">Siap Meningkatkan Setup Anda?</h2>
            <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
              Bergabunglah dengan ribuan pelanggan yang telah meningkatkan pengalaman gaming dan produktivitas mereka bersama aksesori premium Nusa Digital.
            </p>
          </div>

          <button
            onClick={onShopNow}
            className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-10 py-4 rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 inline-flex items-center gap-2 group"
          >
            Mulai Belanja
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>
    </div>
  );
}
