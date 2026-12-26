import { fireEvent, render, screen } from '@testing-library/react';
import { BookOpen } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from '../src/components/ToastProvider';
import { EmptyState } from '../src/components/EmptyState';
import { ProfileSetup } from '../src/components/AuthOnboarding';
import { PyqHub } from '../src/components/PyqHub';
import { FlashcardsHub } from '../src/components/FlashcardsHub';

function ToastHarness({ onUndo }: { onUndo: () => void }) {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        showToast({
          title: 'Bookmark removed',
          tone: 'info',
          action: { label: 'Undo', onClick: onUndo },
        })
      }
    >
      Trigger Toast
    </button>
  );
}

describe('UI Components Integration', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });
  it('renders Toast notifications with accessible Undo action', () => {
    const onUndo = vi.fn();
    render(
      <ToastProvider>
        <ToastHarness onUndo={onUndo} />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Trigger Toast'));
    expect(screen.getByText('Bookmark removed')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /undo/i }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Bookmark removed')).not.toBeInTheDocument();
  });

  it('renders EmptyState and triggers recovery action', () => {
    const onReset = vi.fn();
    render(
      <EmptyState
        icon={BookOpen}
        title="No matching courses"
        description="Reset filters to view all subjects."
        actionLabel="Reset filters"
        onAction={onReset}
      />
    );
    expect(screen.getByText('No matching courses')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('displays accessible inline validation errors on ProfileSetup', () => {
    const mockUser = {
      uid: 'u1',
      displayName: '',
      email: 'student@example.com',
      photoURL: '',
    } as Parameters<typeof ProfileSetup>[0]['user'];

    render(
      <ToastProvider>
        <ProfileSetup user={mockUser} onSaved={vi.fn()} />
      </ToastProvider>
    );

    const nameInput = screen.getByPlaceholderText(/piyush singh/i);
    fireEvent.change(nameInput, { target: { value: 'A' } });
    fireEvent.click(screen.getByRole('button', { name: /save & open dashboard/i }));

    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getAllByText(/at least 2 characters/i).length).toBeGreaterThan(0);
  });

  it('paginates PyqHub results when All Semesters exceeds 12 papers', () => {
    window.history.replaceState(null, '', '/bca/sem/1?view=pyqs&psem=0');
    render(
      <ToastProvider>
        <PyqHub initialDegree="bca" initialSemester={0} onBack={vi.fn()} />
      </ToastProvider>
    );

    expect(screen.getByText(/showing 12 of/i)).toBeInTheDocument();
    const loadMoreBtn = screen.getByRole('button', { name: /load \d+ more/i });
    fireEvent.click(loadMoreBtn);
    expect(screen.getByText(/showing 24 of/i)).toBeInTheDocument();
  });

  it('hides degree and semester pickers in FlashcardsHub when student profile is locked', () => {
    const onEditProfile = vi.fn();
    render(
      <ToastProvider>
        <FlashcardsHub
          defaultDegree="bca"
          defaultSemester={3}
          lockedProfile={true}
          specialization="group-a"
          onEditProfile={onEditProfile}
          onBack={vi.fn()}
          onOpenSubject={vi.fn()}
        />
      </ToastProvider>
    );

    expect(screen.queryByRole('group', { name: /degree filter/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tablist', { name: /semester selector/i })).not.toBeInTheDocument();
    const changeBtn = screen.getByRole('button', { name: /bca · sem iii · change/i });
    fireEvent.click(changeBtn);
    expect(onEditProfile).toHaveBeenCalledTimes(1);
  });

  it('hides degree and semester pickers in PyqHub when student profile is locked', () => {
    const onEditProfile = vi.fn();
    render(
      <ToastProvider>
        <PyqHub
          initialDegree="bca"
          initialSemester={3}
          lockedProfile={true}
          specialization="group-a"
          onEditProfile={onEditProfile}
          onBack={vi.fn()}
        />
      </ToastProvider>
    );

    expect(screen.queryByRole('group', { name: /select program/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /filter by semester/i })).not.toBeInTheDocument();
    const changeBtn = screen.getByRole('button', { name: /bca · sem iii · change/i });
    fireEvent.click(changeBtn);
    expect(onEditProfile).toHaveBeenCalledTimes(1);
  });
});
