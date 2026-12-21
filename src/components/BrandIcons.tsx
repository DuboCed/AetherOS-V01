import React, { useId } from 'react';
import { AppId } from '../types/os';

const sizeMap = {
  sm: 'w-5 h-5',
  md: 'w-7 h-7',
  lg: 'w-11 h-11',
};

export const AppBrandIcon: React.FC<{ appId: AppId; size?: 'sm' | 'md' | 'lg' }> = ({
  appId,
  size = 'md',
}) => {
  const uid = useId().replace(/:/g, '');
  const cls = `${sizeMap[size]} shrink-0 drop-shadow-[0_2px_5px_rgba(0,0,0,0.35)]`;

  switch (appId) {
    case 'brave':
      // Official Brave Browser Faceted Lion Head Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-braveMain`} x1="12" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF7A00" />
              <stop offset="48%" stopColor="#FB542B" />
              <stop offset="100%" stopColor="#D61E3C" />
            </linearGradient>
            <linearGradient id={`${uid}-braveSide`} x1="6" y1="14" x2="32" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF961F" />
              <stop offset="100%" stopColor="#E63626" />
            </linearGradient>
          </defs>
          {/* Outer Lion Mane Silhouette */}
          <path
            d="M32 4L22 9L14 7L10 15L12 22L8 29L13 42L21 53L32 60L43 53L51 42L56 29L52 22L54 15L50 7L42 9L32 4Z"
            fill={`url(#${uid}-braveMain)`}
          />
          {/* Left Mane Facet Highlight */}
          <path
            d="M32 4L22 9L14 7L10 15L12 22L8 29L13 42L21 53L32 60V4Z"
            fill={`url(#${uid}-braveSide)`}
            fillOpacity="0.45"
          />
          {/* Deep Red Inner Cheek & Crown Facets */}
          <path
            d="M15 17L23 14L32 18L41 14L49 17L47 26L50 34L42 48L32 54L22 48L14 34L17 26L15 17Z"
            fill="#C81E32"
            fillOpacity="0.35"
          />
          {/* White Geometric Lion Face */}
          <path
            d="M32 13L24.5 16.5L18.5 15L17 21.5L22.5 24.5L19.5 31L23 41.5L32 49.5L41 41.5L44.5 31L41.5 24.5L47 21.5L45.5 15L39.5 16.5L32 13Z"
            fill="#FFFFFF"
          />
          {/* Lion Forehead & Brow Ridges */}
          <path
            d="M32 16.5L25.5 21L21 20.5L24.5 25.5L32 23.5L39.5 25.5L43 20.5L38.5 21L32 16.5Z"
            fill="#FB542B"
          />
          {/* Lion Eyes */}
          <path d="M23.2 26.8L28.5 28.4L26.8 30.8L22.6 29.2L23.2 26.8Z" fill="#D61E3C" />
          <path d="M40.8 26.8L35.5 28.4L37.2 30.8L41.4 29.2L40.8 26.8Z" fill="#D61E3C" />
          {/* Lion Nose Bridge & Nose */}
          <path d="M32 23.5L29.2 33.5L32 36.2L34.8 33.5L32 23.5Z" fill="#F2F4F8" />
          <path d="M27.2 34.5L32 33L36.8 34.5L32 39.2L27.2 34.5Z" fill="#FB542B" />
          {/* Lion Mouth & Chin Shadow */}
          <path d="M26.5 41.2L32 39.2L37.5 41.2L32 45.2L26.5 41.2Z" fill="#E63626" fillOpacity="0.85" />
          <path d="M29 43.2L32 45.8L35 43.2L32 48.2L29 43.2Z" fill="#FFFFFF" />
        </svg>
      );

    case 'outlook':
      // Official Microsoft 365 Fluent Outlook Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-olBadge`} x1="4" y1="20" x2="36" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1B7EE6" />
              <stop offset="100%" stopColor="#0A4B9B" />
            </linearGradient>
            <linearGradient id={`${uid}-olFlap`} x1="20" y1="30" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#28A8EA" />
              <stop offset="100%" stopColor="#0078D4" />
            </linearGradient>
          </defs>
          {/* Back Calendar / Inbox Blue Card */}
          <rect x="20" y="6" width="36" height="32" rx="4" fill="#0364B8" />
          {/* Top Calendar Header */}
          <path d="M20 10C20 7.8 21.8 6 24 6H52C54.2 6 56 7.8 56 10V15H20V10Z" fill="#0078D4" />
          {/* Calendar Grid Tiles */}
          <rect x="24" y="18" width="9" height="8" rx="1" fill="#28A8EA" />
          <rect x="34.5" y="18" width="9" height="8" rx="1" fill="#50D9FF" />
          <rect x="45" y="18" width="7.5" height="8" rx="1" fill="#1490DF" />
          <rect x="24" y="27.5" width="9" height="8" rx="1" fill="#1490DF" />
          <rect x="34.5" y="27.5" width="9" height="8" rx="1" fill="#28A8EA" />
          <rect x="45" y="27.5" width="7.5" height="8" rx="1" fill="#0364B8" />
          {/* Open Envelope Base */}
          <rect x="18" y="29" width="40" height="29" rx="4" fill="#0A2767" />
          {/* Envelope Left & Right Flaps */}
          <path d="M18 33L38 45L58 33V54C58 56.2 56.2 58 54 58H22C19.8 58 18 56.2 18 54V33Z" fill={`url(#${uid}-olFlap)`} />
          <path d="M18 54.5L36.5 43.2L58 56C57.2 57.2 55.7 58 54 58H22C20 58 18.4 56.5 18 54.5Z" fill="#50D9FF" fillOpacity="0.65" />
          {/* Front Left Rounded Cobalt "O" Tile */}
          <rect x="6" y="20" width="28" height="28" rx="5" fill={`url(#${uid}-olBadge)`} />
          <rect x="6.5" y="20.5" width="27" height="27" rx="4.5" stroke="#50D9FF" strokeOpacity="0.35" strokeWidth="1" />
          {/* Crisp White Letter O */}
          <ellipse cx="20" cy="34" rx="6.8" ry="8.2" stroke="#FFFFFF" strokeWidth="3.8" />
        </svg>
      );

    case 'editor':
      // Official Microsoft Visual Studio Code Folded Ribbon Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-vsRight`} x1="46" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#32B5F1" />
              <stop offset="100%" stopColor="#1F9CF0" />
            </linearGradient>
            <linearGradient id={`${uid}-vsTop`} x1="10" y1="44" x2="50" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#007ACC" />
              <stop offset="100%" stopColor="#22A7F2" />
            </linearGradient>
          </defs>
          {/* Back-Fold Ribbon (Top-Left to Bottom-Right) */}
          <path
            d="M46.5 57.8C45.4 58.3 44.1 58.1 43.2 57.3L8.2 25.3C6.8 24 6.8 21.8 8.3 20.6L12.1 17.5C13.3 16.5 15 16.6 16.2 17.6L55.2 47.4L46.5 57.8Z"
            fill="#0065A9"
          />
          {/* Crossing Front-Fold Ribbon (Bottom-Left to Top-Right) */}
          <path
            d="M46.5 6.2C45.4 5.7 44.1 5.9 43.2 6.7L8.2 38.7C6.8 40 6.8 42.2 8.3 43.4L12.1 46.5C13.3 47.5 15 47.4 16.2 46.4L55.2 16.6L46.5 6.2Z"
            fill={`url(#${uid}-vsTop)`}
          />
          {/* Right Vertical Solid Bar */}
          <path
            d="M46.5 6.2L55.6 10.6C57.1 11.3 58 12.8 58 14.4V49.6C58 51.2 57.1 52.7 55.6 53.4L46.5 57.8C47.7 57.2 48.4 56 48.4 54.6V9.4C48.4 8 47.7 6.8 46.5 6.2Z"
            fill={`url(#${uid}-vsRight)`}
          />
        </svg>
      );

    case 'xbox':
      // Official Xbox Green 3D Sphere & Tapering X Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-xboxSphere`} cx="35%" cy="25%" r="72%">
              <stop offset="0%" stopColor="#35C735" />
              <stop offset="52%" stopColor="#107C10" />
              <stop offset="100%" stopColor="#074707" />
            </radialGradient>
            <clipPath id={`${uid}-xboxClip`}>
              <circle cx="32" cy="32" r="28" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="28" fill={`url(#${uid}-xboxSphere)`} />
          <g clipPath={`url(#${uid}-xboxClip)`}>
            {/* Upper-Left to Lower-Right White Crescent Swoosh */}
            <path
              d="M15.2 10.8C22.4 11.4 29.2 15.8 32 19.6C34.8 15.8 41.6 11.4 48.8 10.8C45.2 8.2 39.2 6.8 32 11.6C24.8 6.8 18.8 8.2 15.2 10.8Z"
              fill="#FFFFFF"
              fillOpacity="0.96"
            />
            <path
              d="M12.6 12.6C19.8 13.8 25.8 18.8 29.3 24.4C21.2 31.8 14.5 41.5 11.4 51.6L16.5 55.2C20.2 44.5 26.2 35.6 32 30.8C37.8 35.6 43.8 44.5 47.5 55.2L52.6 51.6C49.5 41.5 42.8 31.8 34.7 24.4C38.2 18.8 44.2 13.8 51.4 12.6L47.5 9.6C41.8 10.4 36.2 14.4 32 19.2C27.8 14.4 22.2 10.4 16.5 9.6L12.6 12.6Z"
              fill="#FFFFFF"
            />
          </g>
          {/* Subtle Specular Edge Ring */}
          <circle cx="32" cy="32" r="27.5" stroke="#5CE65C" strokeOpacity="0.28" strokeWidth="1" />
        </svg>
      );

    case 'files':
      // Official Windows 11 Fluent File Explorer Folder Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-fldBack`} x1="6" y1="10" x2="58" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E6A926" />
              <stop offset="100%" stopColor="#C98810" />
            </linearGradient>
            <linearGradient id={`${uid}-fldFront`} x1="8" y1="22" x2="56" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE17D" />
              <stop offset="55%" stopColor="#F5BC38" />
              <stop offset="100%" stopColor="#E19C14" />
            </linearGradient>
            <linearGradient id={`${uid}-fldClip`} x1="20" y1="45" x2="44" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#28A8EA" />
              <stop offset="100%" stopColor="#0067B8" />
            </linearGradient>
          </defs>
          {/* Back Folder Tab & Body */}
          <path
            d="M6 15.5C6 12.5 8.5 10 11.5 10H24.2C25.8 10 27.3 10.7 28.4 11.9L31.4 15.5H52.5C55.5 15.5 58 18 58 21V48.5C58 51.5 55.5 54 52.5 54H11.5C8.5 54 6 51.5 6 48.5V15.5Z"
            fill={`url(#${uid}-fldBack)`}
          />
          {/* White Document Edge Peeking Out */}
          <rect x="11" y="18.5" width="42" height="10" rx="2" fill="#FFFFFF" fillOpacity="0.92" />
          {/* Front Golden Fluent Folder Cover */}
          <path
            d="M6 25C6 22.8 7.8 21 10 21H54C56.2 21 58 22.8 58 25V48.5C58 51.5 55.5 54 52.5 54H11.5C8.5 54 6 51.5 6 48.5V25Z"
            fill={`url(#${uid}-fldFront)`}
          />
          {/* Subtle Top Rim Highlight */}
          <path d="M9 22H55" stroke="#FFF4C2" strokeWidth="1.2" strokeLinecap="round" />
          {/* Iconic Windows 11 Blue Bottom Center Stand/Clip */}
          <path
            d="M19.5 47.5C19.5 45.8 20.8 44.5 22.5 44.5H41.5C43.2 44.5 44.5 45.8 44.5 47.5V54H19.5V47.5Z"
            fill={`url(#${uid}-fldClip)`}
          />
          <rect x="23" y="47" width="18" height="2" rx="1" fill="#7DE0FF" fillOpacity="0.7" />
        </svg>
      );

    case 'terminal':
      // Official Microsoft Windows Terminal Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-wtBody`} x1="6" y1="18" x2="58" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#383838" />
              <stop offset="100%" stopColor="#1B1B1B" />
            </linearGradient>
          </defs>
          {/* Main Rounded Charcoal Frame */}
          <rect x="5" y="10" width="54" height="44" rx="6" fill={`url(#${uid}-wtBody)`} />
          {/* Signature Windows Terminal 3-Tone Top Tab Bar */}
          <path d="M5 16C5 12.7 7.7 10 11 10H23V20H5V16Z" fill="#525252" />
          <rect x="23" y="10" width="18" height="10" fill="#737373" />
          <path d="M41 10H53C56.3 10 59 12.7 59 16V20H41V10Z" fill="#999999" />
          {/* Crisp White >_ Prompt */}
          <path
            d="M16 29.5L26 36.5L16 43.5"
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M31 44H47" stroke="#FFFFFF" strokeWidth="4.4" strokeLinecap="round" />
        </svg>
      );

    case 'control':
      // Official Windows 11 Microsoft Defender / Windows Security 4-Quadrant Blue Shield
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <clipPath id={`${uid}-defShield`}>
              <path d="M32 5L9 14V30.5C9 45.2 19.1 55.6 32 60C44.9 55.6 55 45.2 55 30.5V14L32 5Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${uid}-defShield)`}>
            {/* Top-Left Bright Cyan */}
            <rect x="7" y="4" width="25" height="28" fill="#50E6FF" />
            {/* Top-Right Azure */}
            <rect x="32" y="4" width="25" height="28" fill="#28A8EA" />
            {/* Bottom-Left Microsoft Blue */}
            <rect x="7" y="32" width="25" height="30" fill="#0078D4" />
            {/* Bottom-Right Deep Cobalt */}
            <rect x="32" y="32" width="25" height="30" fill="#005A9E" />
          </g>
          {/* Crisp Outer Rim Specular */}
          <path
            d="M32 5.8L9.8 14.5V30.5C9.8 44.6 19.5 54.8 32 59.1C44.5 54.8 54.2 44.6 54.2 30.5V14.5L32 5.8Z"
            stroke="#A5F3FC"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
        </svg>
      );

    case 'packages':
      // Official Windows 11 Microsoft Store Shopping Bag with 4-Color Windows Logo
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-msBag`} x1="10" y1="18" x2="54" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#D6E0EC" />
            </linearGradient>
          </defs>
          {/* Top Metallic Handle */}
          <path
            d="M21 19V14C21 9.6 25.9 6.5 32 6.5C38.1 6.5 43 9.6 43 14V19"
            stroke="#7C8D9E"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Frosted Pearl-White Shopping Bag Body */}
          <rect x="8" y="18" width="48" height="39" rx="5" fill={`url(#${uid}-msBag)`} />
          {/* Subtle Bottom Fold Shadow */}
          <path d="M8 50H56V52C56 54.8 53.8 57 51 57H13C10.2 57 8 54.8 8 52V50Z" fill="#B8C7D9" />
          {/* Official 4-Color Microsoft Logo Centered */}
          <rect x="21.5" y="27.5" width="9.5" height="9.5" rx="1" fill="#F25022" />
          <rect x="33" y="27.5" width="9.5" height="9.5" rx="1" fill="#7FBA00" />
          <rect x="21.5" y="39" width="9.5" height="9.5" rx="1" fill="#00A4EF" />
          <rect x="33" y="39" width="9.5" height="9.5" rx="1" fill="#FFB900" />
        </svg>
      );

    case 'crystaldisk':
      // Official-Style CrystalDiskInfo Metallic Hard Drive + Blue Magnetic Platter + Actuator Arm
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-cdCase`} x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EEF3F8" />
              <stop offset="50%" stopColor="#B8C6D4" />
              <stop offset="100%" stopColor="#7A8B9C" />
            </linearGradient>
            <radialGradient id={`${uid}-cdPlatter`} cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#E0F7FF" />
              <stop offset="45%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0369A1" />
            </radialGradient>
          </defs>
          {/* Metallic Drive Chassis */}
          <rect x="10" y="5" width="44" height="54" rx="5" fill={`url(#${uid}-cdCase)`} stroke="#475569" strokeWidth="1.6" />
          {/* Inner Drive Well */}
          <rect x="13.5" y="8.5" width="37" height="47" rx="3" fill="#273444" />
          {/* 4 Corner Mounting Screws */}
          <circle cx="14" cy="9" r="1.4" fill="#CBD5E1" />
          <circle cx="50" cy="9" r="1.4" fill="#CBD5E1" />
          <circle cx="14" cy="55" r="1.4" fill="#CBD5E1" />
          <circle cx="50" cy="55" r="1.4" fill="#CBD5E1" />
          {/* Reflective Blue-Chrome Magnetic Platter */}
          <circle cx="32" cy="27" r="15.5" fill={`url(#${uid}-cdPlatter)`} stroke="#BAE6FD" strokeWidth="1.2" />
          <circle cx="32" cy="27" r="11" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
          <circle cx="32" cy="27" r="5" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
          <circle cx="32" cy="27" r="2" fill="#334155" />
          {/* Precision Actuator Arm */}
          <path d="M17.5 47.5L26 32.5L28.5 34L22.5 49.5Z" fill="#E2E8F0" stroke="#475569" strokeWidth="0.9" />
          <circle cx="19.5" cy="48" r="3.6" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
          {/* CrystalDiskInfo Signature Cyan "Good" Crystal Gem */}
          <polygon points="44,41 50,47 44,53 38,47" fill="#00E5FF" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );

    case 'hwinfo':
      // Official-Style HWiNFO64 Deep Blue Technical Badge with Bold "HWi" & "64"
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-hwBg`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D6EFD" />
              <stop offset="55%" stopColor="#0047AB" />
              <stop offset="100%" stopColor="#00235B" />
            </linearGradient>
          </defs>
          {/* Metallic Outer Bevel & Blue Core */}
          <rect x="5" y="5" width="54" height="54" rx="10" fill={`url(#${uid}-hwBg)`} stroke="#93C5FD" strokeWidth="2" />
          {/* Subtle Top Glass Gloss */}
          <path d="M7 15C7 10.6 10.6 7 15 7H49C53.4 7 57 10.6 57 15V26C42 32 22 32 7 26V15Z" fill="#FFFFFF" fillOpacity="0.14" />
          {/* Authentic Bold "HWi" Typography */}
          <text
            x="31"
            y="34"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="21"
            letterSpacing="-0.8"
          >
            HW
          </text>
          {/* Golden-Orange "i" Information Emblem + 64 Bar */}
          <rect x="13" y="40" width="38" height="12" rx="3" fill="#001B44" fillOpacity="0.75" />
          <text
            x="25"
            y="49.5"
            textAnchor="middle"
            fill="#FBBF24"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="11"
          >
            iNFO
          </text>
          <text
            x="44.5"
            y="49.5"
            textAnchor="middle"
            fill="#38BDF8"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="10.5"
          >
            64
          </text>
        </svg>
      );

    case 'runtime':
      // Official-Style Windows Executable (.exe) Application Window with DirectX/Proton Accent
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-exeHdr`} x1="6" y1="8" x2="58" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0078D4" />
              <stop offset="100%" stopColor="#00529B" />
            </linearGradient>
          </defs>
          {/* Classic Windows .exe Application Frame */}
          <rect x="6" y="9" width="52" height="46" rx="5" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
          <path d="M6 14C6 11.2 8.2 9 11 9H53C55.8 9 58 11.2 58 14V21H6V14Z" fill={`url(#${uid}-exeHdr)`} />
          {/* Classic Window Control Dots */}
          <circle cx="43" cy="15" r="1.8" fill="#BAE6FD" />
          <circle cx="48.5" cy="15" r="1.8" fill="#BAE6FD" />
          <circle cx="54" cy="15" r="1.8" fill="#FCA5A5" />
          {/* Inner .EXE Badge + DirectX Stylized X */}
          <rect x="13" y="27" width="38" height="21" rx="3" fill="#0F172A" />
          <text
            x="32"
            y="41.5"
            textAnchor="middle"
            fill="#38BDF8"
            fontFamily="ui-monospace, monospace"
            fontWeight="900"
            fontSize="13.5"
            letterSpacing="0.5"
          >
            .EXE
          </text>
        </svg>
      );

    case 'builder':
      // Official-Style Metallic Rainbow Optical ISO Disc Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-isoDisc`} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="35%" stopColor="#CBD5E1" />
              <stop offset="70%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id={`${uid}-isoSpec1`} x1="12" y1="12" x2="36" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#C084FC" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F472B6" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id={`${uid}-isoSpec2`} x1="52" y1="52" x2="28" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          {/* Main Metallic Disc */}
          <circle cx="32" cy="32" r="27" fill={`url(#${uid}-isoDisc)`} stroke="#64748B" strokeWidth="1.5" />
          {/* Iridescent Rainbow Light Wedges */}
          <path d="M32 5A27 27 0 0 1 56 20L37 29A7 7 0 0 0 32 25V5Z" fill={`url(#${uid}-isoSpec1)`} />
          <path d="M32 59A27 27 0 0 1 8 44L27 35A7 7 0 0 0 32 39V59Z" fill={`url(#${uid}-isoSpec2)`} />
          {/* Center Polycarbonate Ring & Spindle Hole */}
          <circle cx="32" cy="32" r="10.5" fill="#CBD5E1" fillOpacity="0.55" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="32" cy="32" r="5.5" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1.6" />
        </svg>
      );

    case 'studio':
      // Official Windows 11 Brushed Metallic Blue-Silver Settings Gear Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-gearMetal`} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#94C5F8" />
              <stop offset="48%" stopColor="#3B82C4" />
              <stop offset="100%" stopColor="#1D4E89" />
            </linearGradient>
          </defs>
          {/* 8-Tooth Precision Fluent Gear */}
          <path
            d="M27.4 6H36.6L38.4 13.1C40.3 13.7 42.1 14.5 43.7 15.5L50.1 11.7L56.6 18.2L52.8 24.6C53.8 26.2 54.6 28 55.2 29.9L60 31.4V32.6L55.2 34.1C54.6 36 53.8 37.8 52.8 39.4L56.6 45.8L50.1 52.3L43.7 48.5C42.1 49.5 40.3 50.3 38.4 50.9L36.6 58H27.4L25.6 50.9C23.7 50.3 21.9 49.5 20.3 48.5L13.9 52.3L7.4 45.8L11.2 39.4C10.2 37.8 9.4 36 8.8 34.1L4 32.6V31.4L8.8 29.9C9.4 28 10.2 26.2 11.2 24.6L7.4 18.2L13.9 11.7L20.3 15.5C21.9 14.5 23.7 13.7 25.6 13.1L27.4 6Z"
            fill={`url(#${uid}-gearMetal)`}
            stroke="#BAE6FD"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle cx="32" cy="32" r="12.5" fill="#E2E8F0" stroke="#1E3A5F" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="6.8" fill="#0F172A" />
        </svg>
      );

    case 'monitor':
      // Official Windows 11 Task Manager Performance Telemetry Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <rect x="6" y="10" width="52" height="44" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.2" />
          <path d="M6 16C6 12.7 8.7 10 12 10H52C55.3 10 58 12.7 58 16V19H6V16Z" fill="#0078D4" />
          {/* Telemetry Grid */}
          <path d="M18 19V54M32 19V54M46 19V54M6 31H58M6 43H58" stroke="#1E293B" strokeWidth="1.2" />
          {/* Area Fill & Crisp Performance Wave */}
          <path d="M9 44H18L24 27L31 46L39 32L45 38H55V52H9V44Z" fill="#38BDF8" fillOpacity="0.22" />
          <path
            d="M9 44H18L24 27L31 46L39 32L45 38H55"
            stroke="#38BDF8"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'devmgr':
      // Official-Style Windows/Linux Device Manager PCI Expansion Card & Motherboard Chip Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-pcb`} x1="8" y1="10" x2="56" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
          </defs>
          {/* Silver PCI Mounting Bracket */}
          <rect x="6" y="10" width="6" height="44" rx="1.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
          {/* Classic Emerald Circuit Board */}
          <rect x="12" y="14" width="45" height="33" rx="3" fill={`url(#${uid}-pcb)`} stroke="#4ADE80" strokeWidth="1.4" />
          {/* Gold PCIe Edge Connector Pins */}
          <rect x="18" y="47" width="32" height="6" rx="1" fill="#F59E0B" />
          <path d="M22 47V53M26 47V53M30 47V53M36 47V53M40 47V53M44 47V53" stroke="#78350F" strokeWidth="1.4" />
          {/* Main Silicon Controller IC + Traces */}
          <rect x="24" y="22" width="18" height="16" rx="2" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.4" />
          <circle cx="33" cy="30" r="3.5" fill="#38BDF8" />
          <path d="M16 24H24M16 32H24M42 26H52M42 34H52" stroke="#86EFAC" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'booster':
      // Official-Style System Performance Turbo Gauge & Lightning Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-turboRing`} x1="8" y1="50" x2="56" y2="14" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00F0FF" />
              <stop offset="55%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#FF2A6D" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="27" fill="#0B1222" stroke="#334155" strokeWidth="2" />
          <path
            d="M14 44A22 22 0 1 1 50 44"
            stroke={`url(#${uid}-turboRing)`}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* High-Speed Turbo Needle & Bolt */}
          <path d="M35 16L24 34H32L29 48L41 29H33L35 16Z" fill="#FCEE0A" />
        </svg>
      );

    case 'utilities':
      // Official-Style Windows 11 Fluent Calculator & Utilities Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <rect x="10" y="6" width="44" height="52" rx="7" fill="#1E293B" stroke="#64748B" strokeWidth="1.6" />
          {/* LCD Screen */}
          <rect x="15" y="11" width="34" height="12" rx="2.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
          <rect x="31" y="15" width="14" height="4" rx="1" fill="#38BDF8" />
          {/* Keypad Buttons */}
          <rect x="15" y="28" width="9" height="7" rx="2" fill="#475569" />
          <rect x="27.5" y="28" width="9" height="7" rx="2" fill="#475569" />
          <rect x="40" y="28" width="9" height="7" rx="2" fill="#334155" />
          <rect x="15" y="38" width="9" height="7" rx="2" fill="#475569" />
          <rect x="27.5" y="38" width="9" height="7" rx="2" fill="#475569" />
          <rect x="40" y="38" width="9" height="17" rx="2" fill="#0078D4" />
          <rect x="15" y="48" width="9" height="7" rx="2" fill="#475569" />
          <rect x="27.5" y="48" width="9" height="7" rx="2" fill="#475569" />
        </svg>
      );

    case 'lyra':
      // Futuristic Luminous Neural-Iris AI Sphere Icon for Lyra
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-lyraRim`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00F0FF" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#FF2A6D" />
            </linearGradient>
            <radialGradient id={`${uid}-lyraCore`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#A5F3FC" />
              <stop offset="45%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#090D24" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="27" fill="#060B1E" stroke={`url(#${uid}-lyraRim)`} strokeWidth="3.2" />
          <circle cx="32" cy="32" r="19" fill={`url(#${uid}-lyraCore)`} fillOpacity="0.88" />
          <path
            d="M14 32C20 22 44 22 50 32C44 42 20 42 14 32Z"
            stroke="#00F0FF"
            strokeWidth="2.2"
            fill="#060B1E"
            fillOpacity="0.45"
          />
          <path d="M32 19L37.5 32L32 45L26.5 32L32 19Z" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="3.6" fill="#00F0FF" />
        </svg>
      );

    case 'welcome':
    default:
      // Official AetherOS 4-Pane Hybrid Diamond Core Logo
      return (
        <svg viewBox="0 0 120 120" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-aeTL`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <linearGradient id={`${uid}-aeTR`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <linearGradient id={`${uid}-aeBL`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
            <linearGradient id={`${uid}-aeBR`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#9333ea" />
            </linearGradient>
          </defs>
          <polygon points="22,14 56,14 56,56 14,56 14,22" fill={`url(#${uid}-aeTL)`} />
          <polygon points="64,14 98,14 106,22 106,56 64,56" fill={`url(#${uid}-aeTR)`} />
          <polygon points="14,64 56,64 56,106 22,106 14,98" fill={`url(#${uid}-aeBL)`} />
          <polygon points="64,64 106,64 106,98 98,106 64,106" fill={`url(#${uid}-aeBR)`} />
          <circle cx="60" cy="60" r="14" fill="#040710" />
          <path d="M60 50L68 60L60 70L52 60Z" fill="#00f0ff" />
        </svg>
      );
  }
};

/**
 * Authentic base software icons for packages listed in the Aether Store (Steam, Blender, Affinity,
 * VS Code, Docker, Microsoft 365, Adobe Photoshop, Epic Games, DaVinci Resolve, OBS Studio,
 * Discord, PowerToys, Ollama, Outlook, CrystalDiskInfo, HWiNFO64).
 */
export const PackageBrandIcon: React.FC<{ pkgId: string; size?: 'sm' | 'md' }> = ({
  pkgId,
  size = 'md',
}) => {
  const uid = useId().replace(/:/g, '');
  const cls = size === 'sm' ? 'w-6 h-6 shrink-0' : 'w-9 h-9 shrink-0 drop-shadow-[0_2px_5px_rgba(0,0,0,0.3)]';

  if (pkgId === 'pkg-vscode') return <AppBrandIcon appId="editor" size={size === 'sm' ? 'sm' : 'md'} />;
  if (pkgId === 'pkg-outlook') return <AppBrandIcon appId="outlook" size={size === 'sm' ? 'sm' : 'md'} />;
  if (pkgId === 'pkg-crystaldiskinfo') return <AppBrandIcon appId="crystaldisk" size={size === 'sm' ? 'sm' : 'md'} />;
  if (pkgId === 'pkg-hwinfo64') return <AppBrandIcon appId="hwinfo" size={size === 'sm' ? 'sm' : 'md'} />;

  switch (pkgId) {
    case 'pkg-steam-proton':
      // Official Steam Navy Sphere & White Piston Arm Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-steam`} x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#111D2E" />
              <stop offset="55%" stopColor="#051839" />
              <stop offset="100%" stopColor="#1387B8" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="28" fill={`url(#${uid}-steam)`} />
          <circle cx="42" cy="24" r="8.5" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="42" cy="24" r="3.8" fill="#FFFFFF" />
          <circle cx="24" cy="43" r="6.5" stroke="#FFFFFF" strokeWidth="3.2" />
          <circle cx="24" cy="43" r="3.2" fill="#FFFFFF" />
          <path d="M35.5 29L27.5 38.5M6 35L21 41.5" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'pkg-blender':
      // Official Blender Orange 3-Prong Ring & Blue Eye Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <circle cx="36" cy="36" r="14.5" stroke="#EA7600" strokeWidth="6.5" />
          <circle cx="36" cy="36" r="7.5" fill="#FFFFFF" />
          <circle cx="36" cy="36" r="5" fill="#265787" />
          <path d="M23 23L34 14M13 33H24M16 45L25 38" stroke="#EA7600" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'pkg-affinity':
      // Official Affinity Geometric Triangular Prism Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="11" fill="#1B72BE" />
          <path d="M32 14L50 47H14L32 14Z" fill="#54C3F1" />
          <path d="M32 14L50 47H34L25 31L32 14Z" fill="#FFFFFF" fillOpacity="0.88" />
          <path d="M22 47L32 29L41 47H22Z" fill="#1B72BE" />
        </svg>
      );

    case 'pkg-docker':
      // Official Docker Blue Whale & Containers Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <rect x="20" y="22" width="6" height="6" rx="1" fill="#2496ED" />
          <rect x="27.5" y="22" width="6" height="6" rx="1" fill="#2496ED" />
          <rect x="35" y="22" width="6" height="6" rx="1" fill="#2496ED" />
          <rect x="27.5" y="14.5" width="6" height="6" rx="1" fill="#2496ED" />
          <rect x="12.5" y="29.5" width="6" height="6" rx="1" fill="#2496ED" />
          <rect x="20" y="29.5" width="6" height="6" rx="1" fill="#2496ED" />
          <rect x="27.5" y="29.5" width="6" height="6" rx="1" fill="#2496ED" />
          <rect x="35" y="29.5" width="6" height="6" rx="1" fill="#2496ED" />
          <path
            d="M8 37.5H47C49.5 34.5 52 33 56 34.5C55 38.5 52.5 41 49.5 41.5C47.5 48.5 40 53 29.5 53C16.5 53 8.5 47 8 37.5Z"
            fill="#2496ED"
          />
          <circle cx="40.5" cy="43.5" r="1.7" fill="#FFFFFF" />
        </svg>
      );

    case 'pkg-office':
      // Official Microsoft 365 / Office Hexagonal Ribbon Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <path d="M12 18L36 8L52 14V50L36 56L12 46L36 49V19L20 23V42L12 46V18Z" fill="#EA3E23" />
        </svg>
      );

    case 'pkg-adobe-cc':
      // Official Adobe Photoshop "Ps" Deep Navy & Cyan Square Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="11" fill="#001E36" stroke="#31A8FF" strokeWidth="2" />
          <text
            x="32"
            y="42"
            textAnchor="middle"
            fill="#31A8FF"
            fontFamily="system-ui, sans-serif"
            fontWeight="800"
            fontSize="27"
          >
            Ps
          </text>
        </svg>
      );

    case 'pkg-epic-heroic':
      // Official Epic Games Dark Shield Emblem
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <path d="M12 8H52V44L32 58L12 44V8Z" fill="#202020" stroke="#E2E8F0" strokeWidth="2.4" />
          <text
            x="32"
            y="34"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, sans-serif"
            fontWeight="900"
            fontSize="16"
          >
            EPIC
          </text>
          <path d="M22 42H42L32 49L22 42Z" fill="#FFFFFF" />
        </svg>
      );

    case 'pkg-davinci':
      // Official DaVinci Resolve 3-Orb RGB Color Wheel Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#0F172A" stroke="#475569" strokeWidth="2" />
          <circle cx="32" cy="21" r="10" fill="#3B82F6" fillOpacity="0.9" />
          <circle cx="22.5" cy="38" r="10" fill="#22C55E" fillOpacity="0.9" />
          <circle cx="41.5" cy="38" r="10" fill="#EF4444" fillOpacity="0.9" />
          <circle cx="32" cy="32" r="4.5" fill="#F8FAFC" />
        </svg>
      );

    case 'pkg-obs':
      // Official OBS Studio Black Sphere with White 3-Blade Swirl
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="27" fill="#18181B" stroke="#71717A" strokeWidth="2" />
          <path
            d="M32 11C23 11 19 20 26 26C19 26 14 35 20 43C25 49 35 47 36 39C42 44 51 39 50 30C49 22 40 20 35 25C39 18 37 11 32 11Z"
            fill="#FFFFFF"
          />
          <circle cx="32" cy="32" r="4.5" fill="#18181B" />
        </svg>
      );

    case 'pkg-discord-spotify':
      // Official Discord Blurple Controller Emblem
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="14" fill="#5865F2" />
          <path
            d="M44.5 21.5C41.8 20.2 39 19.3 36 18.8C35.6 19.5 35.2 20.4 34.9 21.1C31.7 20.6 28.5 20.6 25.3 21.1C25 20.4 24.6 19.5 24.2 18.8C21.2 19.3 18.4 20.2 15.7 21.5C10.3 29.6 8.8 37.5 9.6 45.2C13.2 47.9 16.7 49.5 20.2 50.6C21.1 49.4 21.8 48.1 22.5 46.7C21.2 46.2 20 45.6 18.8 44.9C19.1 44.7 19.4 44.4 19.7 44.2C26.7 47.4 34.4 47.4 41.3 44.2C41.6 44.4 41.9 44.7 42.2 44.9C41 45.6 39.8 46.2 38.5 46.7C39.2 48.1 39.9 49.4 40.8 50.6C44.3 49.5 47.8 47.9 51.4 45.2C52.3 36.2 49.9 28.4 44.5 21.5Z"
            fill="#FFFFFF"
          />
          <circle cx="24" cy="35.5" r="3.6" fill="#5865F2" />
          <circle cx="39.5" cy="35.5" r="3.6" fill="#5865F2" />
        </svg>
      );

    case 'pkg-powertoys':
      // Official Microsoft PowerToys Colorful Monitor Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <rect x="7" y="10" width="50" height="36" rx="5" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="12" y="15" width="18" height="26" rx="2" fill="#00A4EF" />
          <rect x="33" y="15" width="19" height="12" rx="2" fill="#7FBA00" />
          <rect x="33" y="29" width="9" height="12" rx="2" fill="#F25022" />
          <rect x="44" y="29" width="8" height="12" rx="2" fill="#FFB900" />
          <path d="M24 52H40M32 46V52" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'pkg-ollama-ai':
      // Official Ollama Minimalist Llama Emblem
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="27" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <path
            d="M23 16C20.5 16 19 19 20 24C17 26.5 16 30 16 35C16 44 23 50 32 50C41 50 48 44 48 35C48 30 47 26.5 44 24C45 19 43.5 16 41 16C38.5 16 37 19.5 36.5 22.5C35 22 33.5 22 32 22C30.5 22 29 22 27.5 22.5C27 19.5 25.5 16 23 16Z"
            fill="#0F172A"
          />
          <circle cx="26" cy="34" r="2.3" fill="#FFFFFF" />
          <circle cx="38" cy="34" r="2.3" fill="#FFFFFF" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'pkg-cyber-dx12':
      // Official-Style DirectX 12 Green/Gold X Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="27" fill="#111827" stroke="#22C55E" strokeWidth="2.5" />
          <path d="M18 18L46 46M46 18L18 46" stroke="#22C55E" strokeWidth="7" strokeLinecap="round" />
          <text
            x="32"
            y="36.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, sans-serif"
            fontWeight="900"
            fontSize="14"
          >
            DX12
          </text>
        </svg>
      );

    case 'pkg-timeshift-btrfs':
      // Official-Style TimeMachine Clock Rollback Icon
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#0EA5E9" />
          <path
            d="M18 32A14 14 0 1 1 22.5 42.3"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path d="M12.5 28L18 35L24.5 29" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 23V32L38 36" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return <AppBrandIcon appId="runtime" size={size === 'sm' ? 'sm' : 'md'} />;
  }
};
