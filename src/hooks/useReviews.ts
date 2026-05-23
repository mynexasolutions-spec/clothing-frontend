import { useQuery } from '@tanstack/react-query';
import { getProductReviews } from '../lib/api';
import { catalogQueryOptions } from '../lib/queryConfig';

export const useProductReviews = (productId?: string) => {
  return useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => getProductReviews(productId!),
    enabled: !!productId,
    ...catalogQueryOptions,
  });
};
