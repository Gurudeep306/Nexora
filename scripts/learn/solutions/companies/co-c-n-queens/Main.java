import java.util.*;

public class Main {
    static int full;

    static long go(int cols, int d1, int d2) {
        if (cols == full) return 1;                         // a queen in every row
        long cnt = 0;
        int free = full & ~(cols | d1 | d2);                 // safe columns in this row
        while (free != 0) {
            int bit = free & -free;                          // lowest safe column
            free ^= bit;
            cnt += go(cols | bit, ((d1 | bit) << 1) & full, (d2 | bit) >> 1);   // diagonals move one column per row
        }
        return cnt;
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        full = (1 << n) - 1;
        System.out.println(go(0, 0, 0));
    }
}
