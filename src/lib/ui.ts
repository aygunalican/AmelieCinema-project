import { useLang } from '../store/LangContext'
import type { Lang } from './i18n-db'

const dict = {
  en: {
    // ── ümumi ──
    back: 'Back', details: 'Details', cast: 'Cast', similar: 'Similar', storyline: 'Storyline',
    admitOne: 'Admit one', notFound: 'Ticket not found', backToTickets: '← Back to tickets',
    loading: 'Loading…', error: 'Error',
    director: 'Director', release: 'Release', genre: 'Genre', duration: 'Duration', min: 'min',
    theater: 'Theater', screen: 'Screen', seat: 'Seat', time: 'Time', date: 'Date', title: 'Title', rating: 'Rating',
    location: 'Location', from: 'From', to: 'To', type: 'Type', venue: 'Venue', dates: 'Dates', dressCode: 'Dress code',
    where: 'Where', when: 'When',
    era: 'Era', includes: 'Includes', inStock: 'In stock', left: 'Left', leftN: 'left', soldOut: 'Sold out',
    bookNow: 'Book now', getTicket: 'Get ticket', rentNow: 'Rent now', seats: 'Seats', book: 'Book', rent: 'Rent',
    readMore: 'Read more', comingSoon: 'Coming soon', nothingFound: 'Nothing found',
    storyMovie: 'Dim the lights and settle into a velvet seat. Reserve your place for an evening of pure, old-fashioned cinema at Amélie.',
    storyEvent: 'A night built around the music, the look and the mood. Dress the part, take your place, and let the evening unfold like a reel.',
    storyCostume: 'A look straight from the screen, pressed and ready. Reserve it for your night out and step into the story.',

    // ── booking ──
    row: 'Row', getTickets: 'Get Tickets', searchPh: 'Search a film, genre or year…', clearSearch: 'Clear search',
    choosePlace: 'Choose your place', payment: 'Payment', ticket: 'Ticket', cancel: 'Cancel', next: 'Next',
    total: 'Total', addKeep: 'Add to basket, keep browsing', noSessions: 'No upcoming sessions for this film.',
    noFilmMatch: 'No film matches', pickHint: 'Pick your seats on the map (max {n}).', chooseFilm: 'Choose a film',

    // ── account ──
    myAccount: 'My account', myOrders: 'My orders', noOrders: 'You have no orders yet.', browseTickets: 'Browse tickets',
    signInToView: 'Sign in to see your account and orders.', signIn: 'Sign in', logout: 'Log out',
    paid: 'Paid', reserved: 'Reserved', cancelled: 'Cancelled', pickup: 'Pickup', order: 'Order',
    subtotal: 'Subtotal', discount: 'Discount', admin: 'Admin', member: 'Member',
    kindMovie: 'Cinema', kindEvent: 'Event', kindCostume: 'Costume', tickets: 'tickets', ticketOne: 'ticket', payAtDesk: 'Pay at the desk',

    // ── menyu ──
    navHome: 'Home', navBlog: 'Blog', navTickets: 'Tickets', navAbout: 'About Us', navContact: 'Contact', navGetTickets: 'Get Tickets',

    // ── basket / wishlist ──
    basket: 'Basket', colNo: 'No.', colProduction: 'Production', colQty: 'Qty', colPrice: 'Price',
    totalWord: 'Total', itemOne: 'item', itemMany: 'items', clearBasket: 'Clear basket', continueShopping: 'Continue shopping',
    checkout: 'Checkout', nothingOnBoard: 'Nothing on the board yet.', wholeBasket: 'Your whole basket', less: 'Less', more: 'More', remove: 'Remove',
    wishlist: 'Wishlist', noSaved: 'No productions saved.', savedNext: 'Saved for the next screening.', toBasket: 'To basket',

    // ── hero / ana səhifə / tickets / blog / contact ──
    heroL1: 'Welcome to Amélie Cinema', heroL2: "Tonight's feature · 20:30", heroL3: 'Doors open at 18:00',
    heroL4: 'Fresh popcorn, cold drinks', heroL5: 'Every seat, a front row view', heroL6: 'Lights down. Curtain up.',
    nowShowing: 'Now Showing', nowW1: 'Now', nowW2: 'Showing', soonW1: 'Coming', soonW2: 'Soon', viewAll: 'View all',
    headMoviesT: 'Now Showing', headMoviesS: "Book your seat for tonight's screening",
    headEventsT: 'Theme Nights', headEventsS: 'Live music, parties & special evenings',
    headCostumesT: 'Costume Rack', headCostumesS: 'Rent a look for your night out', nothingFoundFor: 'Nothing found for',
    blogEyebrow: 'News, events & stories', blogT1: 'Cinema', blogT2: 'Journal',
    blogLead: 'Directors, premieres, special nights and everything new at Amélie Cinema.',
    contactUs: 'Contact us', generalAdmission: 'General admission', fName: 'Name', fEmail: 'Email', fMessage: 'Message',
    phName: 'Ali Aliyev', phEmail: 'aliyev@gmail.com', phMessage: 'Tell us about your idea…',
    send: 'Send message', sending: 'Sending…', sent: 'Sent ✓', tryAgain: 'Try again',

    // ── marquee / login / register ──
    mq1: 'NOW SHOWING', mq2: 'DOLBY ATMOS', mq3: '4K ULTRA HD', mq4: 'PREMIUM SEATS', mq5: 'MEMBERS CLUB',
    mq6: 'OPENING NIGHT', mq7: 'EXCLUSIVE SCREENINGS', mq8: 'COMING SOON', mq9: 'BOOK NOW',
    loginTitle: 'Scene 01 · Take your seat', askQ: 'Do you have a ticket?', haveOne: 'Yes, I have one', getMine: 'No, get my ticket',
    action: 'Action!', newHere: 'New here? Register', lblEmail: 'Email', lblPass: 'Pass',
    errEmail: 'Check your email', errPass: 'Password: min 6 characters',
    regTitle: 'Scene 02 · Join the cast', roll: 'Roll camera', haveAcc: 'Have an account? Login',
    lblDirector: 'Director', phYourName: 'your name', errName: 'Write your name (min 2 letters)',
    errExists: 'This email is already registered. Please log in.', infoConfirm: 'Check your inbox, confirm your email, then log in.',

    // ── checkout ──
    stepBasket: 'Basket', stepDetails: 'Details', stepPayment: 'Payment', stepTickets: 'Tickets',
    ePromoUsed:"You already used this code",
    checkW1: 'Check', checkW2: 'out', yourDetails: 'Your details',
    lblName: 'Name', lblPhone: 'Phone', lblPickup: 'Pickup', lblCard: 'Card', lblExpiry: 'Expiry', lblCvc: 'CVC', lblHolder: 'Holder',
    phPhone: '+994 50 000 00 00 (optional)', phHolder: 'Name on card',
    continuePay: 'Continue to payment', backBasket: '← Basket', backDetails: '← Details',
    methodCard: 'Card', payNow: 'Pay now', methodDesk: 'At the desk', reserveArrive: 'Reserve, pay on arrival',
    demoNote: 'Demo payment: no real charge. Test card 4242 4242 4242 4242, any future date, any CVC.',
    deskNote: 'Your seats are held for 30 minutes before the screening. Please pay at the desk.',
    payBtn: 'Pay', reserveSeats: 'Reserve seats',
    receiptSub: 'Box office · receipt', promoPh: 'PROMO CODE', apply: 'Apply', promoW: 'Promo', promoApplied: 'Promo applied', promoBad: 'This code is not valid',
    vat: 'Prices include VAT.', thanks: '★ Thank you · see you at the movies ★', editBasket: '← Edit basket',
    enjoy: 'Enjoy', theShow: 'the show', seatsW: 'Seats', reservedW: 'reserved', copySent: 'A copy was sent to',
    payDeskArrive: 'Pay at the desk when you arrive.', printTickets: 'Print tickets', browseFilms: 'Browse more films', backHome: 'Back to home',
    nothingCheckout: 'Nothing to check out yet.', pickupColon: 'Pickup:',
    errFullName: 'Write your full name', errPhone: 'Phone number looks too short', errPickupNeed: 'Choose a pickup date for the costume',
    errPickupPast: 'Pickup date cannot be in the past', errCard: 'Card number is not valid', errExp: 'Expiry date is not valid (MM/YY)',
    errCvc: 'CVC must be 3 or 4 digits', errHolder: 'Write the name on the card',
    eLogin: 'Please sign in to complete your order', eSeat: 'was just taken. Go back and pick another seat', eSessPast: 'This screening has already started',
    eEventFull: 'This event is sold out', eCostume: 'A costume in your basket is no longer available', ePickup: 'Choose a valid pickup date',
    ePromo: 'Promo code is not valid', eStale: 'Your basket is out of date. Remove old items and add them again', eGeneric: 'Something went wrong',
    basketUpdated: 'Basket updated', itemsRemoved: 'unavailable item(s) were removed', paySuccess: 'Payment successful', orderFailed: 'Order failed',
  },
  az: {
    // ── ümumi ──
    back: 'Geri', details: 'Təfərrüatlar', cast: 'Aktyorlar', similar: 'Bənzərlər', storyline: 'Süjet',
    admitOne: 'Bir nəfərlik', notFound: 'Bilet tapılmadı', backToTickets: '← Biletlərə qayıt',
    loading: 'Yüklənir…', error: 'Xəta',
    director: 'Rejissor', release: 'Buraxılış', genre: 'Janr', duration: 'Müddət', min: 'dəq',
    theater: 'Zal', screen: 'Ekran', seat: 'Yer', time: 'Vaxt', date: 'Tarix', title: 'Ad', rating: 'Reytinq',
    location: 'Məkan', from: 'Başlanır', to: 'Bitir', type: 'Növ', venue: 'Məkan', dates: 'Tarixlər', dressCode: 'Geyim qaydası',
    where: 'Harada', when: 'Nə vaxt',
    era: 'Dövr', includes: 'Daxildir', inStock: 'Stokda', left: 'Qalıb', leftN: 'qalıb', soldOut: 'Bitib',
    bookNow: 'İndi al', getTicket: 'Bilet al', rentNow: 'İcarəyə götür', seats: 'Yerlər', book: 'Bron et', rent: 'İcarə',
    readMore: 'Ətraflı', comingSoon: 'Tezliklə', nothingFound: 'Heç nə tapılmadı',
    storyMovie: 'İşıqları azaldın və məxmər kresloya oturun. Amélie-də əsl klassik kino axşamı üçün yerinizi ayırın.',
    storyEvent: 'Musiqi, görünüş və əhval-ruhiyyə üzərində qurulmuş bir gecə. Geyiminizi seçin, yerinizi tutun və axşamın lent kimi açılmasına icazə verin.',
    storyCostume: 'Birbaşa ekrandan gələn görünüş, ütülənmiş və hazırdır. Gecəniz üçün ayırın və hekayənin içinə addımlayın.',

    // ── booking ──
    row: 'Sıra', getTickets: 'Bilet al', searchPh: 'Film, janr və ya il axtar…', clearSearch: 'Axtarışı təmizlə',
    choosePlace: 'Yerinizi seçin', payment: 'Ödəniş', ticket: 'Bilet', cancel: 'Ləğv et', next: 'Davam',
    total: 'Cəmi', addKeep: 'Səbətə at, baxmağa davam et', noSessions: 'Bu film üçün gələcək seans yoxdur.',
    noFilmMatch: 'Heç bir film uyğun gəlmir', pickHint: 'Xəritədən yerlərinizi seçin (maks. {n}).', chooseFilm: 'Film seçin',

    // ── account ──
    myAccount: 'Hesabım', myOrders: 'Sifarişlərim', noOrders: 'Hələ sifarişiniz yoxdur.', browseTickets: 'Biletlərə bax',
    signInToView: 'Hesabınızı və sifarişlərinizi görmək üçün daxil olun.', signIn: 'Daxil ol', logout: 'Çıxış',
    paid: 'Ödənilib', reserved: 'Rezerv', cancelled: 'Ləğv edilib', pickup: 'Təhvil', order: 'Sifariş',
    subtotal: 'Aralıq cəm', discount: 'Endirim', admin: 'Admin', member: 'Üzv',
    kindMovie: 'Kino', kindEvent: 'Tədbir', kindCostume: 'Kostyum', tickets: 'bilet', ticketOne: 'bilet', payAtDesk: 'Kassada ödə',

    // ── menyu ──
    navHome: 'Ana səhifə', navBlog: 'Bloq', navTickets: 'Biletlər', navAbout: 'Haqqımızda', navContact: 'Əlaqə', navGetTickets: 'Bilet al',

    // ── basket / wishlist ──
    basket: 'Səbət', colNo: '№', colProduction: 'Məhsul', colQty: 'Say', colPrice: 'Qiymət',
    totalWord: 'Cəmi', itemOne: 'məhsul', itemMany: 'məhsul', clearBasket: 'Səbəti təmizlə', continueShopping: 'Alışa davam et',
    checkout: 'Ödənişə keç', nothingOnBoard: 'Hələ heç nə yoxdur.', wholeBasket: 'Bütün səbət', less: 'Azalt', more: 'Artır', remove: 'Sil',
    wishlist: 'Sevimlilər', noSaved: 'Heç nə saxlanmayıb.', savedNext: 'Növbəti seans üçün saxlanıb.', toBasket: 'Səbətə at',

    // ── hero / ana səhifə / tickets / blog / contact ──
    heroL1: 'Amélie Kinoteatrına xoş gəlmisiniz', heroL2: 'Bu axşamın filmi · 20:30', heroL3: 'Qapılar 18:00-da açılır',
    heroL4: 'Təzə popkorn, soyuq içkilər', heroL5: 'Hər yer ön sıra görünüşüdür', heroL6: 'İşıqlar sönür. Pərdə açılır.',
    nowShowing: 'Hazırda nümayiş', nowW1: 'Hazırda', nowW2: 'Nümayişdə', soonW1: 'Tezliklə', soonW2: 'Ekranlarda', viewAll: 'Hamısına bax',
    headMoviesT: 'Hazırda nümayişdə', headMoviesS: 'Bu axşamkı seans üçün yerinizi ayırın',
    headEventsT: 'Tematik gecələr', headEventsS: 'Canlı musiqi, partilər və xüsusi axşamlar',
    headCostumesT: 'Kostyum rəfi', headCostumesS: 'Gecəniz üçün görünüşü icarəyə götürün', nothingFoundFor: 'Heç nə tapılmadı:',
    blogEyebrow: 'Xəbərlər, tədbirlər və hekayələr', blogT1: 'Kino', blogT2: 'Jurnalı',
    blogLead: 'Rejissorlar, premyeralar, xüsusi gecələr və Amélie Kinoteatrında bütün yeniliklər.',
    contactUs: 'Bizimlə əlaqə', generalAdmission: 'Ümumi giriş', fName: 'Ad', fEmail: 'E-poçt', fMessage: 'Mesaj',
    phName: 'Əli Əliyev', phEmail: 'aliyev@gmail.com', phMessage: 'İdeyanız barədə yazın…',
    send: 'Mesaj göndər', sending: 'Göndərilir…', sent: 'Göndərildi ✓', tryAgain: 'Yenidən cəhd et',

    // ── marquee / login / register ──
    mq1: 'İNDİ NÜMAYİŞDƏ', mq2: 'DOLBY ATMOS', mq3: '4K ULTRA HD', mq4: 'PREMİUM YERLƏR', mq5: 'ÜZVLƏR KLUBU',
    mq6: 'AÇILIŞ GECƏSİ', mq7: 'EKSKLÜZİV SEANSLAR', mq8: 'TEZLİKLƏ', mq9: 'İNDİ BRON ET',
    loginTitle: 'Səhnə 01 · Yerinizi tutun', askQ: 'Biletiniz var?', haveOne: 'Bəli, var', getMine: 'Xeyr, bilet alım',
    action: 'Motor!', newHere: 'Yenisiniz? Qeydiyyat', lblEmail: 'E-poçt', lblPass: 'Şifrə',
    errEmail: 'E-poçtu yoxlayın', errPass: 'Şifrə: ən azı 6 simvol',
    regTitle: 'Səhnə 02 · Kastə qoşulun', roll: 'Çəkiliş başlasın', haveAcc: 'Hesabınız var? Daxil olun',
    lblDirector: 'Rejissor', phYourName: 'adınız', errName: 'Adınızı yazın (ən azı 2 hərf)',
    errExists: 'Bu e-poçt artıq qeydiyyatdadır. Daxil olun.', infoConfirm: 'Poçtunuzu yoxlayın, e-poçtu təsdiqləyin, sonra daxil olun.',

    // ── checkout ──
    stepBasket: 'Səbət', stepDetails: 'Məlumat', stepPayment: 'Ödəniş', stepTickets: 'Biletlər',
      ePromoUsed:"Artiq istifade elemisiz ",
    checkW1: 'Ödə', checkW2: 'niş', yourDetails: 'Məlumatlarınız',
    lblName: 'Ad', lblPhone: 'Telefon', lblPickup: 'Təhvil', lblCard: 'Kart', lblExpiry: 'Müddət', lblCvc: 'CVC', lblHolder: 'Sahibi',
    phPhone: '+994 50 000 00 00 (ixtiyari)', phHolder: 'Kartdakı ad',
    continuePay: 'Ödənişə davam et', backBasket: '← Səbət', backDetails: '← Məlumat',
    methodCard: 'Kart', payNow: 'İndi ödə', methodDesk: 'Kassada', reserveArrive: 'Rezerv et, gələndə ödə',
    demoNote: 'Demo ödəniş: real çıxarış yoxdur. Test kartı 4242 4242 4242 4242, istənilən gələcək tarix və CVC.',
    deskNote: 'Yerləriniz seansdan 30 dəqiqə əvvələ qədər saxlanılır. Kassada ödəyin.',
    payBtn: 'Ödə', reserveSeats: 'Yerləri rezerv et',
    receiptSub: 'Kassa · qəbz', promoPh: 'PROMO KOD', apply: 'Tətbiq et', promoW: 'Promo', promoApplied: 'Promo tətbiq olundu', promoBad: 'Bu kod keçərli deyil',
    vat: 'Qiymətlərə ƏDV daxildir.', thanks: '★ Təşəkkürlər · kinoda görüşənədək ★', editBasket: '← Səbəti dəyiş',
    enjoy: 'Tamaşadan', theShow: 'zövq alın', seatsW: 'Yerlər', reservedW: 'rezerv edildi', copySent: 'Surət göndərildi:',
    payDeskArrive: 'Gələndə kassada ödəyin.', printTickets: 'Biletləri çap et', browseFilms: 'Daha çox film', backHome: 'Ana səhifəyə',
    nothingCheckout: 'Ödəniləcək heç nə yoxdur.', pickupColon: 'Təhvil:',
    errFullName: 'Tam adınızı yazın', errPhone: 'Telefon nömrəsi çox qısadır', errPickupNeed: 'Kostyum üçün təhvil tarixini seçin',
    errPickupPast: 'Təhvil tarixi keçmişdə ola bilməz', errCard: 'Kart nömrəsi düzgün deyil', errExp: 'Müddət düzgün deyil (AA/İİ)',
    errCvc: 'CVC 3 və ya 4 rəqəm olmalıdır', errHolder: 'Kartdakı adı yazın',
    eLogin: 'Sifarişi tamamlamaq üçün daxil olun', eSeat: 'yeri indicə tutuldu. Geri qayıdıb başqa yer seçin', eSessPast: 'Bu seans artıq başlayıb',
    eEventFull: 'Bu tədbirin biletləri bitib', eCostume: 'Səbətdəki kostyum artıq mövcud deyil', ePickup: 'Düzgün təhvil tarixi seçin',
    ePromo: 'Promo kod keçərli deyil', eStale: 'Səbət köhnəlib. Köhnə məhsulları silib yenidən əlavə edin', eGeneric: 'Xəta baş verdi',
    basketUpdated: 'Səbət yeniləndi', itemsRemoved: 'mövcud olmayan məhsul silindi', paySuccess: 'Ödəniş uğurludur', orderFailed: 'Sifariş alınmadı',
  },
} as const

export type UiKey = keyof typeof dict.en

export const t = (key: UiKey, lang: Lang): string => dict[lang][key] ?? dict.en[key]

export function useT() {
  const { lang } = useLang()
  return (key: UiKey) => t(key, lang)
}