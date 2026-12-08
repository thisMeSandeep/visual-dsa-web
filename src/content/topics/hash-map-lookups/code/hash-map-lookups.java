import java.util.HashMap;
import java.util.Map;

// Remember what you've seen in a map, so each question is one lookup.
class HashMapLookups {
    // a is in any order.
    static int[] pairSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>(); // @line pair-start
        for (int i = 0; i < a.length; i++) {
            Integer j = seen.get(target - a[i]);
            if (j != null) return new int[] {j, i}; // @line pair-found
            seen.put(a[i], i); // @line pair-store
        }
        return null; // @line pair-none
    }

    static Map<Character, Integer> count(String word) {
        Map<Character, Integer> counts = new HashMap<>(); // @line count-start
        for (char letter : word.toCharArray()) {
            counts.merge(letter, 1, Integer::sum); // @line count-add
        }
        return counts;
    }

    static boolean anagram(String a, String b) {
        if (a.length() != b.length()) return false; // @line anagram-lengths
        Map<Character, Integer> counts = count(a);
        for (char letter : b.toCharArray()) {
            if (counts.getOrDefault(letter, 0) == 0) return false; // @line anagram-missing
            counts.merge(letter, -1, Integer::sum); // @line anagram-take
        }
        return true; // @line anagram-done
    }

    static int firstUnique(String word) {
        Map<Character, Integer> counts = count(word);
        for (int i = 0; i < word.length(); i++) {
            if (counts.get(word.charAt(i)) == 1) { // @line unique-check
                return i; // @line unique-found
            }
        }
        return -1; // @line unique-none
    }
}
