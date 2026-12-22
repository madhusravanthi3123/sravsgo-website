// Converted from App: lib/features/flights/providers/flight_booking_provider.dart
// SAME State + SAME Logic For Website - FIXED SSR Token Path

import { create } from 'zustand';
import type {
  FlightOffer, FlightSearchRequest, FlightPassenger,
  FlightContactDetails, FlightSsrOption,
  FlightSsrResult, FlightFareConfirmationResult, FlightBookingResult
} from '@/types/flight';
import { searchFlights, confirmFare, fetchSsr, bookFlight } from './flight-service';

interface FlightBookingState {
  isSearching: boolean;
  isConfirmingFare: boolean;
  isLoadingSsr: boolean;
  isBooking: boolean;

  searchError: string | null;
  fareConfirmationError: string | null;
  ssrError: string | null;
  bookingError: string | null;
  bookingResult: FlightBookingResult | null;
  lastBookedTransactionId: string | null;

  lastSearchRequest: FlightSearchRequest | null;
  searchTokenId: string | null;
  offers: FlightOffer[];
  selectedOffer: FlightOffer | null;

  fareConfirmationResult: any | null;
  ssrResult: { meals: FlightSsrOption[]; baggage: FlightSsrOption[]; seats: FlightSsrOption[] } | null;

  selectedMeals: Record<number, FlightSsrOption>;
  selectedBaggage: Record<number, FlightSsrOption>;
  selectedSeats: Record<number, FlightSsrOption>;

  passengers: FlightPassenger[];
  contactDetails: FlightContactDetails | null;

  totalMealCharges: number;
  totalBaggageCharges: number;
  totalSeatCharges: number;
  totalAddonsCharges: number;
  selectedAddonsCount: number;
  requiredPassengerCount: number;
  hasAllPassengerDetails: boolean;
  hasContactDetails: boolean;
  hasSearchResults: boolean;
  hasConfirmedFare: boolean;

  searchFlights: (req: FlightSearchRequest) => Promise<boolean>;
  selectOffer: (offer: FlightOffer) => void;
  confirmSelectedFare: () => Promise<boolean>;
  loadSsrOptions: (forceRefresh?: any) => Promise<void>;
  setPassengerMeal: (idx: number, meal: FlightSsrOption | null) => void;
  setPassengerBaggage: (idx: number, bag: FlightSsrOption | null) => void;
  setPassengerSeat: (idx: number, seat: FlightSsrOption | null) => void;
  savePassengers: (p: FlightPassenger[]) => void;
  setContactDetails: (c: FlightContactDetails) => void;
  buildUp17PassengerPayload: () => any[];
  bookConfirmedFlight: (paymentTransactionId: string, accessToken: string) => Promise<boolean>;
  clearSelectedOffer: () => void;
  clearSearchError: () => void;
  resetSearch: () => void;
}

function calcTotals(s: { selectedMeals: Record<number, FlightSsrOption>; selectedBaggage: Record<number, FlightSsrOption>; selectedSeats: Record<number, FlightSsrOption> }) {
  const meal = Object.values(s.selectedMeals).reduce((sum, i) => sum + i.price, 0);
  const bag = Object.values(s.selectedBaggage).reduce((sum, i) => sum + i.price, 0);
  const seat = Object.values(s.selectedSeats).reduce((sum, i) => sum + i.price, 0);
  return { totalMealCharges: meal, totalBaggageCharges: bag, totalSeatCharges: seat, totalAddonsCharges: meal + bag + seat, selectedAddonsCount: Object.keys(s.selectedMeals).length + Object.keys(s.selectedBaggage).length + Object.keys(s.selectedSeats).length };
}

export const useFlightBookingStore = create<FlightBookingState>((set, get) => ({
  isSearching: false, isConfirmingFare: false, isLoadingSsr: false, isBooking: false,
  searchError: null, fareConfirmationError: null, ssrError: null, bookingError: null,
  bookingResult: null, lastBookedTransactionId: null,
  lastSearchRequest: null, searchTokenId: null, offers: [], selectedOffer: null,
  fareConfirmationResult: null, ssrResult: null,
  selectedMeals: {}, selectedBaggage: {}, selectedSeats: {},
  passengers: [], contactDetails: null,
  totalMealCharges: 0, totalBaggageCharges: 0, totalSeatCharges: 0, totalAddonsCharges: 0,
  selectedAddonsCount: 0, requiredPassengerCount: 0, hasAllPassengerDetails: false,
  hasContactDetails: false, hasSearchResults: false, hasConfirmedFare: false,

  searchFlights: async (request) => {
    if (get().isSearching) return false;
    set({ isSearching: true, searchError: null, fareConfirmationError: null, bookingError: null, bookingResult: null, lastBookedTransactionId: null, lastSearchRequest: request, offers: [], selectedOffer: null, fareConfirmationResult: null, ssrResult: null, selectedMeals: {}, selectedBaggage: {}, selectedSeats: {}, passengers: [], contactDetails: null, totalMealCharges: 0, totalBaggageCharges: 0, totalSeatCharges: 0, totalAddonsCharges: 0, selectedAddonsCount: 0, requiredPassengerCount: request.adults + request.children + request.infants });
    try {
      const result = await searchFlights(request);
      set({ searchTokenId: result.searchTokenId, offers: result.offers, hasSearchResults: true });
      return true;
    } catch (e: any) {
      set({ searchError: e.message || 'Flight Search failed.' });
      return false;
    } finally { set({ isSearching: false }); }
  },

  selectOffer: (offer) => set({ selectedOffer: offer, fareConfirmationResult: null, fareConfirmationError: null, ssrResult: null, ssrError: null, selectedMeals: {}, selectedBaggage: {}, selectedSeats: {}, bookingError: null, bookingResult: null, lastBookedTransactionId: null, passengers: [], contactDetails: null, ...calcTotals({ selectedMeals: {}, selectedBaggage: {}, selectedSeats: {} }) }),

  confirmSelectedFare: async () => {
    const offer = get().selectedOffer;
    if (!offer) { set({ fareConfirmationError: 'Please select a flight first.' }); return false; }
    if (get().isConfirmingFare) return false;
    set({ isConfirmingFare: true, fareConfirmationError: null, fareConfirmationResult: null, ssrResult: null });
    try {
      const result = await confirmFare(offer);
      set({ fareConfirmationResult: result, hasConfirmedFare: true });
      return true;
    } catch (e: any) {
      set({ fareConfirmationError: e.message || 'Fare Confirmation failed.' });
      return false;
    } finally { set({ isConfirmingFare: false }); }
  },

  // FIXED: Token was inside .result - Old code looked only on top - Got empty token = Invalid search token
  loadSsrOptions: async (forceRefresh: any = false) => {
    const force = typeof forceRefresh === 'object' ? !!forceRefresh?.forceRefresh : !!forceRefresh;
    const { fareConfirmationResult, selectedOffer, ssrResult, isLoadingSsr, searchTokenId } = get();
    const fc: any = fareConfirmationResult || {};
    const fcResult: any = fc?.result || fc?.Result || {};
    const offer: any = selectedOffer || {};
    const token =
      fc?.searchTokenId ||
      fc?.SearchTokenId ||
      fcResult?.SearchTokenId ||
      fcResult?.searchTokenId ||
      fcResult?.TokenId ||
      fcResult?.tokenId ||
      offer?.up17SearchTokenId ||
      offer?.searchTokenId ||
      offer?.SearchTokenId ||
      searchTokenId ||
      '';
    const index =
      fc?.resultIndex ??
      fc?.ResultIndex ??
      fcResult?.ResultIndex ??
      fcResult?.resultIndex ??
      fcResult?.Index ??
      offer?.resultIndex ??
      offer?.ResultIndex ??
      offer?.index ??
      '';
    console.log('[SSR] token found?', !!token, 'index:', index, 'fc keys:', Object.keys(fc), 'result keys:', Object.keys(fcResult));
    if (!token || index === '' || index === null || index === undefined) { set({ ssrError: 'Flight reference is missing. Please search again.' }); return; }
    if (isLoadingSsr) return;
    if (!force && ssrResult) return;
    set({ isLoadingSsr: true, ssrError: null });
    try {
      const res = await fetchSsr(token, String(index));
      set({ ssrResult: res });
    } catch (e: any) { set({ ssrError: e.message || 'Unable to load add-ons' }); }
    finally { set({ isLoadingSsr: false }); }
  },

  setPassengerMeal: (idx, meal) => {
    const m = { ...get().selectedMeals };
    if (!meal) delete m[idx]; else m[idx] = meal;
    set({ selectedMeals: m, ...calcTotals({ selectedMeals: m, selectedBaggage: get().selectedBaggage, selectedSeats: get().selectedSeats }) });
  },
  setPassengerBaggage: (idx, bag) => {
    const b = { ...get().selectedBaggage };
    if (!bag) delete b[idx]; else b[idx] = bag;
    set({ selectedBaggage: b, ...calcTotals({ selectedMeals: get().selectedMeals, selectedBaggage: b, selectedSeats: get().selectedSeats }) });
  },
  setPassengerSeat: (idx, seat) => {
    const s = { ...get().selectedSeats };
    if (!seat) delete s[idx];
    else {
      Object.keys(s).forEach(k => { if (Number(k) !== idx && s[Number(k)].seatNo === seat.seatNo) delete s[Number(k)]; });
      s[idx] = seat;
    }
    set({ selectedSeats: s, ...calcTotals({ selectedMeals: get().selectedMeals, selectedBaggage: get().selectedBaggage, selectedSeats: s }) });
  },

  savePassengers: (passengers) => {
    if (passengers.length !== get().requiredPassengerCount) throw new Error('Passenger count does not match the flight search.');
    set({ passengers, hasAllPassengerDetails: true });
  },
  setContactDetails: (c) => set({ contactDetails: c, hasContactDetails: true }),

  buildUp17PassengerPayload: () => {
    const { passengers, contactDetails, selectedMeals, selectedBaggage, selectedSeats } = get();
    if (!contactDetails) throw new Error('Passenger and contact details are incomplete.');
    return passengers.map((p: any, index: number) => {
      const meal = selectedMeals[index], bag = selectedBaggage[index], seat = selectedSeats[index];
      return {
        Title: p.title?.trim(), FirstName: p.firstName?.trim(), LastName: p.lastName?.trim(),
        PaxType: p.passengerType, DateOfBirth: p.dateOfBirth, Gender: p.gender,
        PassportNo: p.passportNumber || null, PassportExpiry: p.passportExpiry || null,
        PassportIssue: p.passportIssueDate || null, PassportIssueCountryCode: p.passportIssuingCountryCode || null,
        Nationality: p.nationality || null, PAN: p.panNumber || null,
        Baggage: bag ? [bag.rawData] : null,
        Meal: meal ? [meal.rawData] : [],
        Seat: seat ? [seat.rawData] : [],
        AddressLine1: contactDetails.addressLine1 || '', AddressLine2: contactDetails.addressLine2 || '',
        City: contactDetails.city || '', CountryCode: (contactDetails.countryCode || '').toUpperCase(),
        CountryName: contactDetails.countryName || '', ContactNo: contactDetails.phoneNumber,
        Email: contactDetails.email, IsLeadPax: index === 0 ? 1 : 0,
        FFAirline: '', FFNumber: '', GSTCompanyAddress: '', GSTCompanyContactNumber: '', GSTCompanyName: '', GSTNumber: '', GSTCompanyEmail: '',
      };
    });
  },

  bookConfirmedFlight: async (paymentTransactionId, accessToken) => {
    const transactionId = paymentTransactionId.trim();
    const confirmedFare = get().fareConfirmationResult;
    if (!transactionId) { set({ bookingError: 'The verified payment transaction ID is missing.' }); return false; }
    if (!confirmedFare) { set({ bookingError: 'The flight fare must be confirmed before booking.' }); return false; }
    if (!get().hasAllPassengerDetails || !get().contactDetails) { set({ bookingError: 'Passenger or contact details are incomplete.' }); return false; }
    if (get().bookingResult?.success && get().lastBookedTransactionId === transactionId) return true;
    if (get().isBooking) return false;
    set({ isBooking: true, bookingError: null });
    try {
      const result: any = await bookFlight(confirmedFare, get().buildUp17PassengerPayload(), transactionId, accessToken);
      set({ bookingResult: result, lastBookedTransactionId: transactionId });
      return true;
    } catch (e: any) { set({ bookingError: e.message || 'The flight could not be booked.' }); return false; }
    finally { set({ isBooking: false }); }
  },

  clearSelectedOffer: () => set({ selectedOffer: null, fareConfirmationResult: null, fareConfirmationError: null, ssrResult: null, ssrError: null, selectedMeals: {}, selectedBaggage: {}, selectedSeats: {}, bookingError: null, bookingResult: null, lastBookedTransactionId: null, passengers: [], contactDetails: null }),
  clearSearchError: () => set({ searchError: null }),
  resetSearch: () => set({ isSearching: false, isConfirmingFare: false, isBooking: false, searchError: null, fareConfirmationError: null, ssrResult: null, ssrError: null, bookingError: null, bookingResult: null, lastBookedTransactionId: null, lastSearchRequest: null, searchTokenId: null, offers: [], selectedOffer: null, fareConfirmationResult: null, passengers: [], contactDetails: null, selectedMeals: {}, selectedBaggage: {}, selectedSeats: {}, totalMealCharges: 0, totalBaggageCharges: 0, totalSeatCharges: 0, totalAddonsCharges: 0, selectedAddonsCount: 0, requiredPassengerCount: 0, hasAllPassengerDetails: false, hasContactDetails: false, hasSearchResults: false, hasConfirmedFare: false }),
}));