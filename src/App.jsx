import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TalentPoolJobs from './pages/TalentPoolJobs';
import InProgressJobs from './pages/InProgressJobs';
import FinishedJobs from './pages/FinishedJobs';
import { ModalProvider } from './contexts/ModalContext';
import { JobsProvider } from './contexts/JobsContext';
import JobModal from './components/JobModal';

function App() {
  return (
    <JobsProvider>
      <ModalProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="banco-de-talentos" element={<TalentPoolJobs />} />
              <Route path="em-andamento" element={<InProgressJobs />} />
              <Route path="finalizadas" element={<FinishedJobs />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <JobModal />
      </ModalProvider>
    </JobsProvider>
  );
}

export default App;
