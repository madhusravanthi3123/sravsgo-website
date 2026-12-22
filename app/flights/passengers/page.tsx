// Passenger + Contact + Address - All In One Page - No Popup - Real App Flow
'use client';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFlightBookingStore } from '@/lib/flight-booking-store';
import { FlightPassengerType } from '@/types/flight';

const COUNTRIES = [
  { code: 'AF', name: 'Afghanistan' }, { code: 'AL', name: 'Albania' }, { code: 'DZ', name: 'Algeria' },
  { code: 'AD', name: 'Andorra' }, { code: 'AO', name: 'Angola' }, { code: 'AG', name: 'Antigua and Barbuda' },
  { code: 'AR', name: 'Argentina' }, { code: 'AM', name: 'Armenia' }, { code: 'AU', name: 'Australia' },
  { code: 'AT', name: 'Austria' }, { code: 'AZ', name: 'Azerbaijan' }, { code: 'BS', name: 'Bahamas' },
  { code: 'BH', name: 'Bahrain' }, { code: 'BD', name: 'Bangladesh' }, { code: 'BB', name: 'Barbados' },
  { code: 'BY', name: 'Belarus' }, { code: 'BE', name: 'Belgium' }, { code: 'BZ', name: 'Belize' },
  { code: 'BJ', name: 'Benin' }, { code: 'BT', name: 'Bhutan' }, { code: 'BO', name: 'Bolivia' },
  { code: 'BA', name: 'Bosnia and Herzegovina' }, { code: 'BW', name: 'Botswana' }, { code: 'BR', name: 'Brazil' },
  { code: 'BN', name: 'Brunei' }, { code: 'BG', name: 'Bulgaria' }, { code: 'BF', name: 'Burkina Faso' },
  { code: 'BI', name: 'Burundi' }, { code: 'KH', name: 'Cambodia' }, { code: 'CM', name: 'Cameroon' },
  { code: 'CA', name: 'Canada' }, { code: 'CV', name: 'Cape Verde' }, { code: 'CF', name: 'Central African Republic' },
  { code: 'TD', name: 'Chad' }, { code: 'CL', name: 'Chile' }, { code: 'CN', name: 'China' },
  { code: 'CO', name: 'Colombia' }, { code: 'KM', name: 'Comoros' }, { code: 'CG', name: 'Congo' },
  { code: 'CD', name: 'Congo, Democratic Republic of the' }, { code: 'CR', name: 'Costa Rica' },
  { code: 'CI', name: "Côte d'Ivoire" }, { code: 'HR', name: 'Croatia' }, { code: 'CU', name: 'Cuba' },
  { code: 'CY', name: 'Cyprus' }, { code: 'CZ', name: 'Czechia' }, { code: 'DK', name: 'Denmark' },
  { code: 'DJ', name: 'Djibouti' }, { code: 'DM', name: 'Dominica' }, { code: 'DO', name: 'Dominican Republic' },
  { code: 'EC', name: 'Ecuador' }, { code: 'EG', name: 'Egypt' }, { code: 'SV', name: 'El Salvador' },
  { code: 'GQ', name: 'Equatorial Guinea' }, { code: 'ER', name: 'Eritrea' }, { code: 'EE', name: 'Estonia' },
  { code: 'SZ', name: 'Eswatini' }, { code: 'ET', name: 'Ethiopia' }, { code: 'FJ', name: 'Fiji' },
  { code: 'FI', name: 'Finland' }, { code: 'FR', name: 'France' }, { code: 'GA', name: 'Gabon' },
  { code: 'GM', name: 'Gambia' }, { code: 'GE', name: 'Georgia' }, { code: 'DE', name: 'Germany' },
  { code: 'GH', name: 'Ghana' }, { code: 'GR', name: 'Greece' }, { code: 'GD', name: 'Grenada' },
  { code: 'GT', name: 'Guatemala' }, { code: 'GN', name: 'Guinea' }, { code: 'GW', name: 'Guinea-Bissau' },
  { code: 'GY', name: 'Guyana' }, { code: 'HT', name: 'Haiti' }, { code: 'HN', name: 'Honduras' },
  { code: 'HU', name: 'Hungary' }, { code: 'IS', name: 'Iceland' }, { code: 'IN', name: 'India' },
  { code: 'ID', name: 'Indonesia' }, { code: 'IR', name: 'Iran' }, { code: 'IQ', name: 'Iraq' },
  { code: 'IE', name: 'Ireland' }, { code: 'IL', name: 'Israel' }, { code: 'IT', name: 'Italy' },
  { code: 'JM', name: 'Jamaica' }, { code: 'JP', name: 'Japan' }, { code: 'JO', name: 'Jordan' },
  { code: 'KZ', name: 'Kazakhstan' }, { code: 'KE', name: 'Kenya' }, { code: 'KI', name: 'Kiribati' },
  { code: 'KP', name: 'Korea, North' }, { code: 'KR', name: 'Korea, South' },
  { code: 'KW', name: 'Kuwait' }, { code: 'KG', name: 'Kyrgyzstan' }, { code: 'LA', name: 'Laos' },
  { code: 'LV', name: 'Latvia' }, { code: 'LB', name: 'Lebanon' }, { code: 'LS', name: 'Lesotho' },
  { code: 'LR', name: 'Liberia' }, { code: 'LY', name: 'Libya' }, { code: 'LI', name: 'Liechtenstein' },
  { code: 'LT', name: 'Lithuania' }, { code: 'LU', name: 'Luxembourg' }, { code: 'MG', name: 'Madagascar' },
  { code: 'MW', name: 'Malawi' }, { code: 'MY', name: 'Malaysia' }, { code: 'MV', name: 'Maldives' },
  { code: 'ML', name: 'Mali' }, { code: 'MT', name: 'Malta' }, { code: 'MH', name: 'Marshall Islands' },
  { code: 'MR', name: 'Mauritania' }, { code: 'MU', name: 'Mauritius' }, { code: 'MX', name: 'Mexico' },
  { code: 'FM', name: 'Micronesia' }, { code: 'MD', name: 'Moldova' }, { code: 'MC', name: 'Monaco' },
  { code: 'MN', name: 'Mongolia' }, { code: 'ME', name: 'Montenegro' }, { code: 'MA', name: 'Morocco' },
  { code: 'MZ', name: 'Mozambique' }, { code: 'MM', name: 'Myanmar' }, { code: 'NA', name: 'Namibia' },
  { code: 'NR', name: 'Nauru' }, { code: 'NP', name: 'Nepal' }, { code: 'NL', name: 'Netherlands' },
  { code: 'NZ', name: 'New Zealand' }, { code: 'NI', name: 'Nicaragua' }, { code: 'NE', name: 'Niger' },
  { code: 'NG', name: 'Nigeria' }, { code: 'MK', name: 'North Macedonia' }, { code: 'NO', name: 'Norway' },
  { code: 'OM', name: 'Oman' }, { code: 'PK', name: 'Pakistan' }, { code: 'PW', name: 'Palau' },
  { code: 'PA', name: 'Panama' }, { code: 'PG', name: 'Papua New Guinea' }, { code: 'PY', name: 'Paraguay' },
  { code: 'PE', name: 'Peru' }, { code: 'PH', name: 'Philippines' }, { code: 'PL', name: 'Poland' },
  { code: 'PT', name: 'Portugal' }, { code: 'QA', name: 'Qatar' }, { code: 'RO', name: 'Romania' },
  { code: 'RU', name: 'Russian Federation' }, { code: 'RW', name: 'Rwanda' }, { code: 'KN', name: 'Saint Kitts and Nevis' },
  { code: 'LC', name: 'Saint Lucia' }, { code: 'VC', name: 'Saint Vincent and the Grenadines' },
  { code: 'WS', name: 'Samoa' }, { code: 'SM', name: 'San Marino' }, { code: 'ST', name: 'Sao Tome and Principe' },
  { code: 'SA', name: 'Saudi Arabia' }, { code: 'SN', name: 'Senegal' }, { code: 'RS', name: 'Serbia' },
  { code: 'SC', name: 'Seychelles' }, { code: 'SL', name: 'Sierra Leone' }, { code: 'SG', name: 'Singapore' },
  { code: 'SK', name: 'Slovakia' }, { code: 'SI', name: 'Slovenia' }, { code: 'SB', name: 'Solomon Islands' },
  { code: 'SO', name: 'Somalia' }, { code: 'ZA', name: 'South Africa' }, { code: 'SS', name: 'South Sudan' },
  { code: 'ES', name: 'Spain' }, { code: 'LK', name: 'Sri Lanka' }, { code: 'SD', name: 'Sudan' },
  { code: 'SR', name: 'Suriname' }, { code: 'SE', name: 'Sweden' }, { code: 'CH', name: 'Switzerland' },
  { code: 'SY', name: 'Syria' }, { code: 'TW', name: 'Taiwan' }, { code: 'TJ', name: 'Tajikistan' },
  { code: 'TZ', name: 'Tanzania' }, { code: 'TH', name: 'Thailand' }, { code: 'TL', name: 'Timor-Leste' },
  { code: 'TG', name: 'Togo' }, { code: 'TO', name: 'Tonga' }, { code: 'TT', name: 'Trinidad and Tobago' },
  { code: 'TN', name: 'Tunisia' }, { code: 'TR', name: 'Türkiye' }, { code: 'TM', name: 'Turkmenistan' },
  { code: 'TV', name: 'Tuvalu' }, { code: 'UG', name: 'Uganda' }, { code: 'UA', name: 'Ukraine' },
  { code: 'AE', name: 'United Arab Emirates' }, { code: 'GB', name: 'United Kingdom' }, { code: 'US', name: 'United States' },
  { code: 'UY', name: 'Uruguay' }, { code: 'UZ', name: 'Uzbekistan' }, { code: 'VU', name: 'Vanuatu' },
  { code: 'VA', name: 'Vatican City' }, { code: 'VE', name: 'Venezuela' }, { code: 'VN', name: 'Viet Nam' },
  { code: 'YE', name: 'Yemen' }, { code: 'ZM', name: 'Zambia' }, { code: 'ZW', name: 'Zimbabwe' },
];

const DIALS = [
  { iso: 'AF', name: 'Afghanistan', dial: '+93' }, { iso: 'AL', name: 'Albania', dial: '+355' }, { iso: 'DZ', name: 'Algeria', dial: '+213' },
  { iso: 'AD', name: 'Andorra', dial: '+376' }, { iso: 'AO', name: 'Angola', dial: '+244' }, { iso: 'AG', name: 'Antigua and Barbuda', dial: '+1268' },
  { iso: 'AR', name: 'Argentina', dial: '+54' }, { iso: 'AM', name: 'Armenia', dial: '+374' }, { iso: 'AU', name: 'Australia', dial: '+61' },
  { iso: 'AT', name: 'Austria', dial: '+43' }, { iso: 'AZ', name: 'Azerbaijan', dial: '+994' }, { iso: 'BS', name: 'Bahamas', dial: '+1242' },
  { iso: 'BH', name: 'Bahrain', dial: '+973' }, { iso: 'BD', name: 'Bangladesh', dial: '+880' }, { iso: 'BB', name: 'Barbados', dial: '+1246' },
  { iso: 'BY', name: 'Belarus', dial: '+375' }, { iso: 'BE', name: 'Belgium', dial: '+32' }, { iso: 'BZ', name: 'Belize', dial: '+501' },
  { iso: 'BJ', name: 'Benin', dial: '+229' }, { iso: 'BT', name: 'Bhutan', dial: '+975' }, { iso: 'BO', name: 'Bolivia', dial: '+591' },
  { iso: 'BA', name: 'Bosnia and Herzegovina', dial: '+387' }, { iso: 'BW', name: 'Botswana', dial: '+267' }, { iso: 'BR', name: 'Brazil', dial: '+55' },
  { iso: 'BN', name: 'Brunei', dial: '+673' }, { iso: 'BG', name: 'Bulgaria', dial: '+359' }, { iso: 'BF', name: 'Burkina Faso', dial: '+226' },
  { iso: 'BI', name: 'Burundi', dial: '+257' }, { iso: 'KH', name: 'Cambodia', dial: '+855' }, { iso: 'CM', name: 'Cameroon', dial: '+237' },
  { iso: 'CA', name: 'Canada', dial: '+1' }, { iso: 'CV', name: 'Cape Verde', dial: '+238' }, { iso: 'CF', name: 'Central African Republic', dial: '+236' },
  { iso: 'TD', name: 'Chad', dial: '+235' }, { iso: 'CL', name: 'Chile', dial: '+56' }, { iso: 'CN', name: 'China', dial: '+86' },
  { iso: 'CO', name: 'Colombia', dial: '+57' }, { iso: 'KM', name: 'Comoros', dial: '+269' }, { iso: 'CG', name: 'Congo', dial: '+242' },
  { iso: 'CD', name: 'Congo, Democratic Republic of the', dial: '+243' }, { iso: 'CR', name: 'Costa Rica', dial: '+506' },
  { iso: 'CI', name: "Côte d'Ivoire", dial: '+225' }, { iso: 'HR', name: 'Croatia', dial: '+385' }, { iso: 'CU', name: 'Cuba', dial: '+53' },
  { iso: 'CY', name: 'Cyprus', dial: '+357' }, { iso: 'CZ', name: 'Czechia', dial: '+420' }, { iso: 'DK', name: 'Denmark', dial: '+45' },
  { iso: 'DJ', name: 'Djibouti', dial: '+253' }, { iso: 'DM', name: 'Dominica', dial: '+1767' }, { iso: 'DO', name: 'Dominican Republic', dial: '+1809' },
  { iso: 'EC', name: 'Ecuador', dial: '+593' }, { iso: 'EG', name: 'Egypt', dial: '+20' }, { iso: 'SV', name: 'El Salvador', dial: '+503' },
  { iso: 'GQ', name: 'Equatorial Guinea', dial: '+240' }, { iso: 'ER', name: 'Eritrea', dial: '+291' }, { iso: 'EE', name: 'Estonia', dial: '+372' },
  { iso: 'SZ', name: 'Eswatini', dial: '+268' }, { iso: 'ET', name: 'Ethiopia', dial: '+251' }, { iso: 'FJ', name: 'Fiji', dial: '+679' },
  { iso: 'FI', name: 'Finland', dial: '+358' }, { iso: 'FR', name: 'France', dial: '+33' }, { iso: 'GA', name: 'Gabon', dial: '+241' },
  { iso: 'GM', name: 'Gambia', dial: '+220' }, { iso: 'GE', name: 'Georgia', dial: '+995' }, { iso: 'DE', name: 'Germany', dial: '+49' },
  { iso: 'GH', name: 'Ghana', dial: '+233' }, { iso: 'GR', name: 'Greece', dial: '+30' }, { iso: 'GD', name: 'Grenada', dial: '+1473' },
  { iso: 'GT', name: 'Guatemala', dial: '+502' }, { iso: 'GN', name: 'Guinea', dial: '+224' }, { iso: 'GW', name: 'Guinea-Bissau', dial: '+245' },
  { iso: 'GY', name: 'Guyana', dial: '+592' }, { iso: 'HT', name: 'Haiti', dial: '+509' }, { iso: 'HN', name: 'Honduras', dial: '+504' },
  { iso: 'HU', name: 'Hungary', dial: '+36' }, { iso: 'IS', name: 'Iceland', dial: '+354' }, { iso: 'IN', name: 'India', dial: '+91' },
  { iso: 'ID', name: 'Indonesia', dial: '+62' }, { iso: 'IR', name: 'Iran', dial: '+98' }, { iso: 'IQ', name: 'Iraq', dial: '+964' },
  { iso: 'IE', name: 'Ireland', dial: '+353' }, { iso: 'IL', name: 'Israel', dial: '+972' }, { iso: 'IT', name: 'Italy', dial: '+39' },
  { iso: 'JM', name: 'Jamaica', dial: '+1876' }, { iso: 'JP', name: 'Japan', dial: '+81' }, { iso: 'JO', name: 'Jordan', dial: '+962' },
  { iso: 'KZ', name: 'Kazakhstan', dial: '+7' }, { iso: 'KE', name: 'Kenya', dial: '+254' }, { iso: 'KI', name: 'Kiribati', dial: '+686' },
  { iso: 'KP', name: 'Korea, North', dial: '+850' }, { iso: 'KR', name: 'Korea, South', dial: '+82' },
  { iso: 'KW', name: 'Kuwait', dial: '+965' }, { iso: 'KG', name: 'Kyrgyzstan', dial: '+996' }, { iso: 'LA', name: 'Laos', dial: '+856' },
  { iso: 'LV', name: 'Latvia', dial: '+371' }, { iso: 'LB', name: 'Lebanon', dial: '+961' }, { iso: 'LS', name: 'Lesotho', dial: '+266' },
  { iso: 'LR', name: 'Liberia', dial: '+231' }, { iso: 'LY', name: 'Libya', dial: '+218' }, { iso: 'LI', name: 'Liechtenstein', dial: '+423' },
  { iso: 'LT', name: 'Lithuania', dial: '+370' }, { iso: 'LU', name: 'Luxembourg', dial: '+352' }, { iso: 'MG', name: 'Madagascar', dial: '+261' },
  { iso: 'MW', name: 'Malawi', dial: '+265' }, { iso: 'MY', name: 'Malaysia', dial: '+60' }, { iso: 'MV', name: 'Maldives', dial: '+960' },
  { iso: 'ML', name: 'Mali', dial: '+223' }, { iso: 'MT', name: 'Malta', dial: '+356' }, { iso: 'MH', name: 'Marshall Islands', dial: '+692' },
  { iso: 'MR', name: 'Mauritania', dial: '+222' }, { iso: 'MU', name: 'Mauritius', dial: '+230' }, { iso: 'MX', name: 'Mexico', dial: '+52' },
  { iso: 'FM', name: 'Micronesia', dial: '+691' }, { iso: 'MD', name: 'Moldova', dial: '+373' }, { iso: 'MC', name: 'Monaco', dial: '+377' },
  { iso: 'MN', name: 'Mongolia', dial: '+976' }, { iso: 'ME', name: 'Montenegro', dial: '+382' }, { iso: 'MA', name: 'Morocco', dial: '+212' },
  { iso: 'MZ', name: 'Mozambique', dial: '+258' }, { iso: 'MM', name: 'Myanmar', dial: '+95' }, { iso: 'NA', name: 'Namibia', dial: '+264' },
  { iso: 'NR', name: 'Nauru', dial: '+674' }, { iso: 'NP', name: 'Nepal', dial: '+977' }, { iso: 'NL', name: 'Netherlands', dial: '+31' },
  { iso: 'NZ', name: 'New Zealand', dial: '+64' }, { iso: 'NI', name: 'Nicaragua', dial: '+505' }, { iso: 'NE', name: 'Niger', dial: '+227' },
  { iso: 'NG', name: 'Nigeria', dial: '+234' }, { iso: 'MK', name: 'North Macedonia', dial: '+389' }, { iso: 'NO', name: 'Norway', dial: '+47' },
  { iso: 'OM', name: 'Oman', dial: '+968' }, { iso: 'PK', name: 'Pakistan', dial: '+92' }, { iso: 'PW', name: 'Palau', dial: '+680' },
  { iso: 'PA', name: 'Panama', dial: '+507' }, { iso: 'PG', name: 'Papua New Guinea', dial: '+675' }, { iso: 'PY', name: 'Paraguay', dial: '+595' },
  { iso: 'PE', name: 'Peru', dial: '+51' }, { iso: 'PH', name: 'Philippines', dial: '+63' }, { iso: 'PL', name: 'Poland', dial: '+48' },
  { iso: 'PT', name: 'Portugal', dial: '+351' }, { iso: 'QA', name: 'Qatar', dial: '+974' }, { iso: 'RO', name: 'Romania', dial: '+40' },
  { iso: 'RU', name: 'Russian Federation', dial: '+7' }, { iso: 'RW', name: 'Rwanda', dial: '+250' }, { iso: 'KN', name: 'Saint Kitts and Nevis', dial: '+1869' },
  { iso: 'LC', name: 'Saint Lucia', dial: '+1758' }, { iso: 'VC', name: 'Saint Vincent and the Grenadines', dial: '+1784' },
  { iso: 'WS', name: 'Samoa', dial: '+685' }, { iso: 'SM', name: 'San Marino', dial: '+378' }, { iso: 'ST', name: 'Sao Tome and Principe', dial: '+239' },
  { iso: 'SA', name: 'Saudi Arabia', dial: '+966' }, { iso: 'SN', name: 'Senegal', dial: '+221' }, { iso: 'RS', name: 'Serbia', dial: '+381' },
  { iso: 'SC', name: 'Seychelles', dial: '+248' }, { iso: 'SL', name: 'Sierra Leone', dial: '+232' }, { iso: 'SG', name: 'Singapore', dial: '+65' },
  { iso: 'SK', name: 'Slovakia', dial: '+421' }, { iso: 'SI', name: 'Slovenia', dial: '+386' }, { iso: 'SB', name: 'Solomon Islands', dial: '+677' },
  { iso: 'SO', name: 'Somalia', dial: '+252' }, { iso: 'ZA', name: 'South Africa', dial: '+27' }, { iso: 'SS', name: 'South Sudan', dial: '+211' },
  { iso: 'ES', name: 'Spain', dial: '+34' }, { iso: 'LK', name: 'Sri Lanka', dial: '+94' }, { iso: 'SD', name: 'Sudan', dial: '+249' },
  { iso: 'SR', name: 'Suriname', dial: '+597' }, { iso: 'SE', name: 'Sweden', dial: '+46' }, { iso: 'CH', name: 'Switzerland', dial: '+41' },
  { iso: 'SY', name: 'Syria', dial: '+963' }, { iso: 'TW', name: 'Taiwan', dial: '+886' }, { iso: 'TJ', name: 'Tajikistan', dial: '+992' },
  { iso: 'TZ', name: 'Tanzania', dial: '+255' }, { iso: 'TH', name: 'Thailand', dial: '+66' }, { iso: 'TL', name: 'Timor-Leste', dial: '+670' },
  { iso: 'TG', name: 'Togo', dial: '+228' }, { iso: 'TO', name: 'Tonga', dial: '+676' }, { iso: 'TT', name: 'Trinidad and Tobago', dial: '+1868' },
  { iso: 'TN', name: 'Tunisia', dial: '+216' }, { iso: 'TR', name: 'Türkiye', dial: '+90' }, { iso: 'TM', name: 'Turkmenistan', dial: '+993' },
  { iso: 'TV', name: 'Tuvalu', dial: '+688' }, { iso: 'UG', name: 'Uganda', dial: '+256' }, { iso: 'UA', name: 'Ukraine', dial: '+380' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '+971' }, { iso: 'GB', name: 'United Kingdom', dial: '+44' }, { iso: 'US', name: 'United States', dial: '+1' },
  { iso: 'UY', name: 'Uruguay', dial: '+598' }, { iso: 'UZ', name: 'Uzbekistan', dial: '+998' }, { iso: 'VU', name: 'Vanuatu', dial: '+678' },
  { iso: 'VA', name: 'Vatican City', dial: '+379' }, { iso: 'VE', name: 'Venezuela', dial: '+58' }, { iso: 'VN', name: 'Viet Nam', dial: '+84' },
  { iso: 'YE', name: 'Yemen', dial: '+967' }, { iso: 'ZM', name: 'Zambia', dial: '+260' }, { iso: 'ZW', name: 'Zimbabwe', dial: '+263' },
];

interface FormData {
  label: string; passengerType: FlightPassengerType; title: string; gender: number | '';
  firstName: string; lastName: string; dob: string; passportNumber: string;
  passportExpiry: string; issuingCountry: string; nationality: string; pan: string;
}

export default function PassengersPage() {
  const router = useRouter();
  const { lastSearchRequest, fareConfirmationResult, savePassengers, selectedOffer, setContactDetails } = useFlightBookingStore();
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [iso, setIso] = useState('IN');
  const [search, setSearch] = useState('');
  const [showDial, setShowDial] = useState(false);
  const [whatsappSame, setWhatsappSame] = useState(true);
  // Address - Inline - No Popup - Pre-fill from localStorage if saved before
  const [addressLine1, setAddressLine1] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('traveller_address_line_1') || '' : '');
  const [addressLine2, setAddressLine2] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('traveller_address_line_2') || '' : '');
  const [city, setCity] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('traveller_city') || '' : '');
  const [addrCountryCode, setAddrCountryCode] = useState(() => typeof window !== 'undefined' ? localStorage.getItem('traveller_country_code') || 'IN' : 'IN');
  const selectedDial = DIALS.find(d => d.iso === iso) || DIALS[0];
  const filtered = DIALS.filter(d => (d.name + d.iso + d.dial).toLowerCase().includes(search.toLowerCase()));
  const addrCountryName = COUNTRIES.find(c => c.code === addrCountryCode)?.name || '';
  const passportRequired = (fareConfirmationResult as any)?.result?.IsPassportRequiredAtBook === true || lastSearchRequest?.isDomestic === false;
  const panRequired = (fareConfirmationResult as any)?.result?.IsPanRequiredAtBook === true;

  const initialForms = useMemo<FormData[]>(() => {
    if (!lastSearchRequest) return [];
    const arr: FormData[] = [];
    const mk = (label: string, t: FlightPassengerType): FormData => ({ label, passengerType: t, title: '', gender: '', firstName: '', lastName: '', dob: '', passportNumber: '', passportExpiry: '', issuingCountry: '', nationality: '', pan: '' });
    for (let i = 0; i < lastSearchRequest.adults; i++) arr.push(mk(`Adult ${i + 1}`, FlightPassengerType.Adult));
    for (let i = 0; i < lastSearchRequest.children; i++) arr.push(mk(`Child ${i + 1}`, FlightPassengerType.Child));
    for (let i = 0; i < lastSearchRequest.infants; i++) arr.push(mk(`Infant ${i + 1}`, FlightPassengerType.Infant));
    return arr;
  }, [lastSearchRequest]);

  const [forms, setForms] = useState<FormData[]>(initialForms);
  const update = (idx: number, patch: Partial<FormData>) => {
    setForms(prev => prev.map((f, i) => i === idx ? { ...f, ...patch, ...(patch.issuingCountry && !f.nationality ? { nationality: patch.issuingCountry } : {}) } : f));
  };
  const dobLimits = (t: FlightPassengerType) => {
    const now = new Date();
    if (t === FlightPassengerType.Adult) return { min: '1900-01-01', max: new Date(now.getFullYear() - 12, now.getMonth(), now.getDate()).toISOString().split('T')[0] };
    if (t === FlightPassengerType.Child) return { min: new Date(now.getFullYear() - 12, now.getMonth(), now.getDate() + 1).toISOString().split('T')[0], max: new Date(now.getFullYear() - 2, now.getMonth(), now.getDate()).toISOString().split('T')[0] };
    return { min: new Date(now.getFullYear() - 2, now.getMonth(), now.getDate() + 1).toISOString().split('T')[0], max: now.toISOString().split('T')[0] };
  };
  const save = () => {
    setError('');
    const nameRe = /^[A-Za-z ]+$/;
    for (const f of forms) {
      if (!f.title || f.gender === '' || !f.dob) { setError(`Complete all required passenger details - ${f.label}`); return; }
      if (!f.firstName.trim() || !nameRe.test(f.firstName.trim())) { setError(`First Name - Use letters only - ${f.label}`); return; }
      if (!f.lastName.trim() || !nameRe.test(f.lastName.trim())) { setError(`Last Name - Use letters only - ${f.label}`); return; }
      if (passportRequired) {
        if (!f.passportNumber.trim()) { setError(`Passport number is required - ${f.label}`); return; }
        if (!f.passportExpiry) { setError(`Enter the passport expiry date for ${f.label}.`); return; }
        if (!f.issuingCountry || !f.nationality) { setError(`Select passport issuing country and nationality for ${f.label}.`); return; }
      }
      if (panRequired && !f.pan.trim()) { setError(`PAN number is required - ${f.label}`); return; }
    }
    const e = email.trim();
    if (!e) { setError('Enter your email address'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { setError('Enter a valid email address'); return; }
    const p = phone.trim();
    if (!p) { setError('Enter your mobile number'); return; }
    if (p.length < 6 || p.length > 15) { setError('Enter a valid mobile number'); return; }
    // Address Validation - Inline - No Popup
    if (!addressLine1.trim()) { setError('Enter Address Line 1'); return; }
    if (!city.trim()) { setError('Enter City'); return; }
    if (!addrCountryCode) { setError('Select Address Country'); return; }
    try {
      const passengers = forms.map(f => ({
        title: f.title, firstName: f.firstName.trim(), lastName: f.lastName.trim(),
        passengerType: f.passengerType, dateOfBirth: f.dob + 'T00:00:00', gender: f.gender as number,
        passportNumber: f.passportNumber.trim() || null, passportExpiry: f.passportExpiry ? f.passportExpiry + 'T00:00:00' : null,
        passportIssueDate: null, passportIssuingCountryCode: f.issuingCountry || null,
        nationality: f.nationality || null, panNumber: f.pan.trim() || null,
      }));
      savePassengers(passengers as any);
      // Save address for next time - So next booking auto-fills
      localStorage.setItem('traveller_address_line_1', addressLine1.trim());
      localStorage.setItem('traveller_address_line_2', addressLine2.trim());
      localStorage.setItem('traveller_city', city.trim());
      localStorage.setItem('traveller_country_code', addrCountryCode);
      localStorage.setItem('traveller_country_name', addrCountryName);
      setContactDetails({ email: e, phoneNumber: `${selectedDial.dial}${p}`, alternatePhoneNumber: whatsappSame ? `${selectedDial.dial}${p}` : '', addressLine1: addressLine1.trim(), addressLine2: addressLine2.trim(), city: city.trim(), countryCode: addrCountryCode.toUpperCase(), countryName: addrCountryName } as any);
      localStorage.setItem('sravsgo_whatsapp_optin', whatsappSame ? '1' : '0');
      router.push('/flights/addons');
    } catch (err: any) { setError(err.message); }
  };

  if (!lastSearchRequest || forms.length === 0) return <div className="p-6 text-center">Flight search details are missing. <button onClick={() => router.push('/flights')} className="text-[#7324B7] font-bold">Search →</button></div>;
  const inputCls = "w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#7324B7] bg-white";
  const labelCls = "block text-[12px] font-semibold text-gray-600 mb-1";

  return (
    <div className="min-h-screen bg-[#F8F6FF] pb-[110px]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="bg-gradient-to-r from-[#7324B7] via-[#8B2FD6] to-[#9932D8] text-white shadow-lg">
        <div className="max-w-[1240px] mx-auto px-4 py-3">
          <p className="font-extrabold text-[15px]">Passenger Details</p>
          <p className="text-[11px] text-white/80">{selectedOffer ? `${selectedOffer.departureCode} → ${selectedOffer.arrivalCode} • ${selectedOffer.allFlightNumbers}` : ''} • {forms.length} Traveller(s) • Enter details as per passport</p>
        </div>
      </div>
      <div className="max-w-[1240px] mx-auto px-4 py-5">
        {passportRequired && <p className="bg-amber-50 border border-amber-200 text-amber-800 text-[13px] p-3 rounded-[16px]">🛂 Passport required for this flight - International / Airline rule - Enter details exactly as per passport</p>}
        <div className={`grid gap-4 mt-4 ${forms.length === 1 ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
        {forms.map((f, idx) => {
          const lim = dobLimits(f.passengerType);
          return (
            <div key={idx} className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 md:p-5">
              <div className="flex items-center justify-between"><h2 className="text-[#7324B7] text-[17px] font-extrabold">👤 {f.label}</h2><span className="bg-[#F3E8FF] text-[#7324B7] px-3 py-1 rounded-full text-[11px] font-extrabold">{f.passengerType === 1 ? 'Adult 12+' : f.passengerType === 2 ? 'Child 2-11' : 'Infant <2'}</span></div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                <div><label className={labelCls}>Title *</label><select value={f.title} onChange={e => update(idx, { title: e.target.value })} className={inputCls}><option value="">Select</option>{['Mr', 'Mrs', 'Ms', 'Master', 'Miss'].map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className={labelCls}>Gender *</label><select value={f.gender} onChange={e => update(idx, { gender: Number(e.target.value) as any })} className={inputCls}><option value="">Select</option><option value={1}>Male</option><option value={2}>Female</option></select></div>
                <div><label className={labelCls}>First Name *</label><input value={f.firstName} onChange={e => update(idx, { firstName: e.target.value })} placeholder="First Name" className={inputCls} /></div>
                <div><label className={labelCls}>Last Name *</label><input value={f.lastName} onChange={e => update(idx, { lastName: e.target.value })} placeholder="Last Name" className={inputCls} /></div>
              </div>
              <div className="mt-3 md:w-1/2 md:pr-1.5"><label className={labelCls}>Date of Birth *</label><input type="date" value={f.dob} min={lim.min} max={lim.max} onChange={e => update(idx, { dob: e.target.value })} className={inputCls} /><p className="text-[11px] text-gray-500 mt-1">{f.passengerType === 1 ? 'Adult: Age 12+' : f.passengerType === 2 ? 'Child: Age 2-11' : 'Infant: Below age 2'}</p></div>
              {passportRequired && <>
                <h3 className="font-extrabold text-[15px] mt-5">🛂 Passport Details</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                  <div><label className={labelCls}>Passport Number *</label><input value={f.passportNumber} onChange={e => update(idx, { passportNumber: e.target.value.toUpperCase() })} placeholder="Passport Number" className={inputCls} /></div>
                  <div><label className={labelCls}>Passport Expiry *</label><input type="date" value={f.passportExpiry} min={new Date().toISOString().split('T')[0]} onChange={e => update(idx, { passportExpiry: e.target.value })} className={inputCls} /></div>
                  <div><label className={labelCls}>Issuing Country *</label><select value={f.issuingCountry} onChange={e => update(idx, { issuingCountry: e.target.value })} className={inputCls}><option value="">Select Country</option>{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</select></div>
                  <div><label className={labelCls}>Nationality *</label><select value={f.nationality} onChange={e => update(idx, { nationality: e.target.value })} className={inputCls}><option value="">Select Country</option>{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</select></div>
                </div>
              </>}
              {panRequired && <div className="mt-3 md:w-1/2"><label className={labelCls}>PAN Number *</label><input value={f.pan} onChange={e => update(idx, { pan: e.target.value.toUpperCase() })} placeholder="PAN Number" className={inputCls} /></div>}
            </div>
          );
        })}
        </div>
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 md:p-5 mt-4">
          <h2 className="text-[#7324B7] text-[17px] font-extrabold">📞 Booking Contact</h2>
          <p className="text-[12px] text-gray-500 mt-1">The airline will use these details for booking updates. Ticket + WhatsApp confirmation will go here.</p>
          <div className="grid md:grid-cols-2 gap-3 mt-4">
            <div><label className={labelCls}>📧 Email / Gmail Address *</label><input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email / Gmail Address" className={inputCls} /></div>
            <div className="flex gap-2.5 items-end">
              <div className="relative w-[135px] shrink-0">
                <label className={labelCls}>Country Code</label>
                <button onClick={() => setShowDial(!showDial)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-semibold flex justify-between bg-white">{iso} {selectedDial.dial} <span className="text-[#7324B7]">{showDial ? '↑' : '↓'}</span></button>
                {showDial && <div className="absolute top-full left-0 w-[280px] bg-white border rounded-xl shadow-xl z-20 mt-1 overflow-hidden"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search country / code" className="w-full p-3 border-b text-sm outline-none" /><div className="max-h-[280px] overflow-y-auto">{filtered.map(d => <button key={d.iso} onClick={() => { setIso(d.iso); setShowDial(false); setSearch(''); }} className="w-full text-left px-3 py-2.5 text-[13px] hover:bg-purple-50">{d.name} ({d.dial})</button>)}</div></div>}
              </div>
              <div className="flex-1"><label className={labelCls}>📞 Primary Mobile Number *</label><input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 15))} type="tel" placeholder="Primary Mobile Number" className={inputCls} /></div>
            </div>
          </div>
          <label className="flex items-center gap-2 mt-4 cursor-pointer"><input type="checkbox" checked={whatsappSame} onChange={e => setWhatsappSame(e.target.checked)} className="w-4 h-4 accent-[#25D366]" /><span className="text-[13px] font-semibold">💬 Send ticket + booking updates on WhatsApp to same number</span></label>
          <p className="text-[11px] text-gray-500 mt-2">Full number saved as: <b>{selectedDial.dial}{phone || 'XXXXXXXXXX'}</b></p>
        </div>

        {/* TRAVELLER ADDRESS - Inline - No Popup - Fill Here Itself */}
        <div className="bg-white rounded-[22px] border border-[#EDE6F7] shadow-sm p-4 md:p-5 mt-4">
          <h2 className="text-[#7324B7] text-[17px] font-extrabold">🏠 Traveller Address</h2>
          <p className="text-[12px] text-gray-500 mt-1">Required by airline for booking. Saved for next time - No need to go to My Account.</p>
          <div className="grid md:grid-cols-2 gap-3 mt-4">
            <div><label className={labelCls}>Address Line 1 *</label><input value={addressLine1} onChange={e => setAddressLine1(e.target.value)} placeholder="Flat / House No, Street" className={inputCls} /></div>
            <div><label className={labelCls}>Address Line 2</label><input value={addressLine2} onChange={e => setAddressLine2(e.target.value)} placeholder="Area / Landmark (Optional)" className={inputCls} /></div>
            <div><label className={labelCls}>City *</label><input value={city} onChange={e => setCity(e.target.value)} placeholder="City" className={inputCls} /></div>
            <div><label className={labelCls}>Country *</label><select value={addrCountryCode} onChange={e => setAddrCountryCode(e.target.value)} className={inputCls}><option value="">Select Country</option>{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</select></div>
          </div>
        </div>

        {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mt-4">{error}</p>}
      </div>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EDE6F7] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] z-20">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0"><p className="text-[11px] text-gray-500">Total Payable</p><p className="font-black text-[20px] text-[#7324B7] leading-tight">{selectedOffer ? `INR ${selectedOffer.totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : ''}</p></div>
          <button onClick={save} className="bg-gradient-to-r from-[#FF6A00] to-[#FF8A3D] text-white px-8 py-3.5 rounded-[14px] font-extrabold text-[14px] shadow-lg shrink-0">Continue →</button>
        </div>
      </div>
    </div>
  );
}