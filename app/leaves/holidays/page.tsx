import HolidayCalendar from '../../../components/leaves/HolidayCalendar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';

export const metadata = {
  title: 'Holiday Calendar'
};

export default function HolidaysPage() {
  return (
    <Box className="mx-auto max-w-6xl px-4 py-6">
      <Breadcrumbs />
      <Chip label="Holiday Calendar" sx={{ bgcolor: 'rgba(23, 99, 79, 0.16)', color: '#17634f', fontWeight: 700, mb: 2 }} />
      <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.04em', color: 'text.primary', mb: 1 }}>
        Holiday Calendar
      </Typography>
      <Typography sx={{ mt: 0, color: 'text.secondary', lineHeight: 1.6, mb: 4 }}>
        View company holidays and important dates.
      </Typography>

      <HolidayCalendar />
    </Box>
  );
}
