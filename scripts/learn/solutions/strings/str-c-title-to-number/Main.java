import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next();
        long n = 0;
        for (int i = 0; i < s.length(); i++) n = n * 26 + (s.charAt(i) - 'A' + 1);
        System.out.println(n);
    }
}
