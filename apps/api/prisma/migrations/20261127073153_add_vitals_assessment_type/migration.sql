-- add the Vitals Scan assessment type.
--
-- Additive only. `prisma migrate dev` generated a full enum rebuild here,
-- because the schema had earlier dropped SIT_TO_STAND and SQUAT without a
-- migration. That rebuild would fail on any database still holding rows with
-- those values, so it was replaced with the one-line change this ticket needs.
-- The SIT_TO_STAND / SQUAT cleanup is separate work.
ALTER TYPE "AssessmentType" ADD VALUE 'VITALS';
