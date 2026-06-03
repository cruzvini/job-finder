import { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

export const JobsContext = createContext();

// Mappers to translate between React camelCase and Supabase snake_case
const mapToApp = (dbJob) => ({
  id: dbJob.id,
  company: dbJob.company || '',
  title: dbJob.title || '',
  linkedinLink: dbJob.linkedin_link || '',
  otherLink: dbJob.other_link || '',
  resumeLink: dbJob.resume_link || '',
  applyDate: dbJob.apply_date || '',
  origin: dbJob.origin || '',
  requirements: dbJob.requirements || '',
  unmetRequirements: dbJob.unmet_requirements || '',
  recruiters: dbJob.recruiters || [],
  techLeads: dbJob.tech_leads || [],
  referrals: dbJob.referrals || [],
  status: dbJob.status || 'Salva',
  score: dbJob.score || 1,
  benefits: dbJob.benefits || [],
  salary: dbJob.salary || '',
  isFavorite: dbJob.is_favorite || false,
  notes: dbJob.notes || '',
  description: dbJob.description || '',
  priority: dbJob.priority || 'medium',
  lastInteractionDate: dbJob.last_interaction_date || '',
  createdAt: dbJob.created_at
});

const mapToDB = (appJob) => {
  const dbObj = {};
  if (appJob.company !== undefined) dbObj.company = appJob.company;
  if (appJob.title !== undefined) dbObj.title = appJob.title;
  if (appJob.linkedinLink !== undefined) dbObj.linkedin_link = appJob.linkedinLink;
  if (appJob.otherLink !== undefined) dbObj.other_link = appJob.otherLink;
  if (appJob.resumeLink !== undefined) dbObj.resume_link = appJob.resumeLink;
  if (appJob.applyDate !== undefined) dbObj.apply_date = appJob.applyDate;
  if (appJob.origin !== undefined) dbObj.origin = appJob.origin;
  if (appJob.requirements !== undefined) dbObj.requirements = appJob.requirements;
  if (appJob.unmetRequirements !== undefined) dbObj.unmet_requirements = appJob.unmetRequirements;
  if (appJob.recruiters !== undefined) dbObj.recruiters = appJob.recruiters;
  if (appJob.techLeads !== undefined) dbObj.tech_leads = appJob.techLeads;
  if (appJob.referrals !== undefined) dbObj.referrals = appJob.referrals;
  if (appJob.status !== undefined) dbObj.status = appJob.status;
  if (appJob.score !== undefined) dbObj.score = appJob.score;
  if (appJob.benefits !== undefined) dbObj.benefits = appJob.benefits;
  if (appJob.salary !== undefined) dbObj.salary = appJob.salary;
  if (appJob.isFavorite !== undefined) dbObj.is_favorite = appJob.isFavorite;
  if (appJob.notes !== undefined) dbObj.notes = appJob.notes;
  if (appJob.description !== undefined) dbObj.description = appJob.description;
  if (appJob.priority !== undefined) dbObj.priority = appJob.priority;
  if (appJob.lastInteractionDate !== undefined) dbObj.last_interaction_date = appJob.lastInteractionDate;
  return dbObj;
};

export function JobsProvider({ children }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchJobs = async () => {
    if (!user) {
      setJobs([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
      
    if (error) {
      console.error('Error fetching jobs:', error);
    } else if (data) {
      setJobs(data.map(mapToApp));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, [user]);

  const addJob = async (job) => {
    if (!user) return;
    const dbData = {
      ...mapToDB(job),
      user_id: user.id
    };
    const { data, error } = await supabase
      .from('jobs')
      .insert([dbData])
      .select()
      .single();
      
    if (error) {
      console.error('Error adding job:', error);
    } else if (data) {
      setJobs(prev => [mapToApp(data), ...prev]);
    }
  };

  const updateJob = async (id, updates) => {
    // Optimistic UI update
    setJobs(prev => prev.map(job => job.id === id ? { ...job, ...updates } : job));
    
    // Send to Supabase
    const dbUpdates = mapToDB(updates);
    const { error } = await supabase
      .from('jobs')
      .update(dbUpdates)
      .eq('id', id);
      
    if (error) {
      console.error('Error updating job:', error);
      // Refetch to sync state if there was an error
      fetchJobs();
    }
  };

  const deleteJob = async (id) => {
    // Optimistic UI delete
    setJobs(prev => prev.filter(job => job.id !== id));
    
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', id);
      
    if (error) {
      console.error('Error deleting job:', error);
      // Refetch to sync state if there was an error
      fetchJobs();
    }
  };

  return (
    <JobsContext.Provider value={{ jobs, addJob, updateJob, deleteJob, loading, searchQuery, setSearchQuery }}>
      {children}
    </JobsContext.Provider>
  );
}

export const useJobs = () => useContext(JobsContext);
