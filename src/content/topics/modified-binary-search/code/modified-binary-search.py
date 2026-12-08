# Modified binary search: each check still rules out half of what's left.

def search_rotated(a, target):
    low, high = 0, len(a) - 1  # @line rot-init
    while low <= high:
        mid = (low + high) // 2  # @line rot-mid
        if a[mid] == target: return mid  # @line rot-found
        if a[low] <= a[mid]:  # @line rot-left-sorted
            if a[low] <= target < a[mid]: high = mid - 1  # @line rot-left-in
            else: low = mid + 1  # @line rot-left-out
        else:  # @line rot-right-sorted
            if a[mid] < target <= a[high]: low = mid + 1  # @line rot-right-in
            else: high = mid - 1  # @line rot-right-out
    return -1  # @line rot-not-found


def find_peak(a):
    low, high = 0, len(a) - 1  # @line peak-init
    while low < high:
        mid = (low + high) // 2  # @line peak-mid
        if a[mid] < a[mid + 1]: low = mid + 1  # @line peak-right
        else: high = mid  # @line peak-left
    return low  # @line peak-done


def ship_within_days(weights, days):
    low, high = max(weights), sum(weights)  # @line cap-init
    while low < high:
        mid = (low + high) // 2  # @line cap-mid
        if days_needed(weights, mid) <= days:  # @line cap-check
            high = mid  # @line cap-works
        else:
            low = mid + 1  # @line cap-fails
    return low  # @line cap-done


def days_needed(weights, capacity):
    days, load = 1, 0
    for w in weights:
        if load + w > capacity: days, load = days + 1, 0
        load += w
    return days
