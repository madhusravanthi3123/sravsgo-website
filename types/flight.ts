// App: lib/features/flights/models/flight_model.dart -> Website

export enum FlightJourneyType {
  OneWay = 1,
  RoundTrip = 2,
  MultiCity = 3,
}

export enum FlightCabinClass {
  Economy = 1,
  PremiumEconomy = 2,
  Business = 3,
  FirstClass = 4,
}

export interface FlightCancellationRule {
  windowLabel: string;
  penaltyLabel: string;
  notes?: string;
}

export interface FlightCancellationPolicy {
  isRefundable: boolean;
  summaryTitle: string;
  summarySubtitle: string;
  rules: FlightCancellationRule[];
  disclaimer: string;
}

export interface FlightSearchRequest {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string | null;
  adults: number;
  children: number;
  infants: number;
  cabinClass: FlightCabinClass;
  journeyType: FlightJourneyType;
  directFlight: boolean;
  isDomestic: boolean;
}

export interface FlightFareOption {
  fareId: string;
  fareFamily: string;
  cabinClassLabel: string;
  totalAmount: number;
  baseFare: number;
  tax: number;
  serviceCharges: number;
  currency: string;
  cabinBaggage: string;
  checkInBaggage: string;
  isRefundable: boolean;
  availableSeats: number;
  remark: string;
  inclusions: string[];
  rawFare: Record<string, any>;
}

export interface FlightSegmentInfo {
  airlineCode: string;
  airlineName: string;
  flightNumber: string;
  originCode: string;
  originCity: string;
  originAirportName: string;
  originTerminal: string;
  destinationCode: string;
  destinationCity: string;
  destinationAirportName: string;
  destinationTerminal: string;
  departureTime: string;
  departureDateLabel: string;
  arrivalTime: string;
  arrivalDateLabel: string;
  durationMinutes: number;
  layoverMinutes: number;
  craft: string;
  tripIndicator?: number;
}

export interface FlightRoundTripLegSummary {
  legIndex: number;
  legLabel: string;
  airlineName: string;
  flightNumbersSummary: string;
  originCode: string;
  destinationCode: string;
  departureTime: string;
  departureDateLabel: string;
  arrivalTime: string;
  arrivalDateLabel: string;
  durationMinutes: number;
  stops: number;
  segments: FlightSegmentInfo[];
}

export interface FlightOffer {
  id: string;
  up17SearchTokenId: string;
  resultIndex: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  allFlightNumbers: string;
  departureCode: string;
  arrivalCode: string;
  departureTime: string;
  arrivalTime: string;
  departureDateLabel: string;
  arrivalDateLabel: string;
  durationHours: number;
  durationMinutes: number;
  stops: number;
  totalAmount: number;
  baseFare: number;
  tax: number;
  serviceCharges: number;
  currency: string;
  cabinBaggage: string;
  checkInBaggage: string;
  isRefundable: boolean;
  fareFamily: string;
  cabinClassLabel: string;
  availableSeats: number;
  remark: string;
  fareOptions: FlightFareOption[];
  segments: FlightSegmentInfo[];
  rawFare: Record<string, any>;
  rawItinerary: Record<string, any>;
  rawSegments: Record<string, any>[];
}

export interface FlightSsrOption {
  code: string;
  description: string;
  price: number;
  currency: string;
  origin: string;
  destination: string;
  flightNumber: string;
  airlineCode: string;
  wayType: number;
  quantity: number;
  weightKg: number;
  rowNo: string;
  seatNo: string;
  seatType: number;
  seatWayType: number;
  compartment: number;
  deck: number;
  availablityType: number;
  rawData: Record<string, any>;
}

export interface FlightSsrResult {
  success: boolean;
  meals: FlightSsrOption[];
  baggage: FlightSsrOption[];
  seats: FlightSsrOption[];
  errorMessage?: string | null;
}

export interface FlightFareConfirmationResult {
  success: boolean;
  searchTokenId: string;
  resultIndex: string;
  isPriceChanged: boolean;
  result: Record<string, any>;
  errorMessage?: string | null;
}

export enum FlightPassengerType {
  Adult = 1,
  Child = 2,
  Infant = 3,
}

export enum FlightPassengerGender {
  Male = 1,
  Female = 2,
}

export interface FlightPassenger {
  title: string;
  firstName: string;
  lastName: string;
  passengerType: FlightPassengerType;
  dateOfBirth: string;
  gender: FlightPassengerGender;
  passportNumber?: string | null;
  passportExpiry?: string | null;
  passportIssueDate?: string | null;
  passportIssuingCountryCode?: string | null;
  nationality?: string | null;
  panNumber?: string | null;
}

export interface FlightContactDetails {
  email: string;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  countryCode?: string;
  countryName?: string;
}

export interface FlightBookingResult {
  success: boolean;
  searchTokenId: string;
  bookingId: string;
  pnr: string;
  result: Record<string, any>;
  errorMessage?: string | null;
}